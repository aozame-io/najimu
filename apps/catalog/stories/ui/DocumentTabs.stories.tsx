/** @jsxImportSource #jsx */
import { FileIcon } from '@najimu/icons';
import {
  DocumentTabs,
  DragArea,
  dropPlace,
  moveBetween,
  Muted,
  Stack,
  TabPanel,
  type DocumentTab,
  type DocumentTabsProps,
} from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, waitFor } from '@soroe/soroe/test';

import { useEffect, useRef, useState } from '#jsx';

import { inEnglish } from '../shared/language';

type Args = DocumentTabsProps<DocumentTab>;

const fileOf = (title: string, unsaved = false): DocumentTab => ({
  id: title,
  title,
  icon: <FileIcon />,
  unsaved,
});

/**
 * The files or pages that the user has open, one of them in sight. Each can be closed and put in another
 * place. For the fixed views of a page there is `Tabs`.
 *
 * - `unsaved` marks a tab with a dot. `onClose` is where your app asks before something is lost
 * - Drag a tab. A finger rests on it first, so that a swipe still scrolls
 * - The keys: the arrows go to another tab, with Shift they move it, and Delete closes it
 * - The menu at the end does all of that too, for people who can neither drag nor type
 * - Several rows go in one `DragArea`. With `transfer`, tabs also go to other windows
 */
const meta: Meta<Args> = {
  title: 'Components/DocumentTabs',
  component: DocumentTabs,
  args: {
    id: 'files',
    label: 'Open files',
    items: [fileOf('main.ts'), fileOf('style.css', true), fileOf('README.md')],
    selected: 'main.ts',
  },
};
export default meta;

function View({ tabs, selected }: { tabs: string; selected: string | undefined }) {
  if (selected === undefined) return <Muted>No file is open.</Muted>;
  return (
    <TabPanel tabs={tabs} selected={selected}>
      <Muted>{selected}</Muted>
    </TabPanel>
  );
}

function Editor({ items: first, selected: opened, ...props }: Args) {
  const [files, setFiles] = useState([...first]);
  const [selected, setSelected] = useState(opened);
  return (
    <>
      <DocumentTabs
        {...props}
        items={files}
        selected={selected}
        onSelect={setSelected}
        onOrder={setFiles}
        onClose={(id, next) => {
          setFiles(files.filter((file) => file.id !== id));
          setSelected(next);
        }}
      />
      <View tabs={props.id} selected={selected} />
    </>
  );
}

export const Default: StoryObj<Args> = { render: (args) => <Editor {...args} /> };

/** Shift and the arrows move a tab, and Delete closes it. The focus goes on to the one beside it. */
export const Keyboard: StoryObj<Args> = {
  render: (args) => <Editor {...args} />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    const titles = () => canvas.getAllByRole('tab').map((el) => el.title);
    await userEvent.click(canvas.getByRole('tab', { name: 'main.ts' }));
    await userEvent.keyboard('{Shift>}{ArrowRight}{/Shift}');
    await waitFor(() => expect(titles()).toEqual(['style.css', 'main.ts', 'README.md']));
    await expect(canvas.getByRole('status')).toHaveTextContent('main.ts, 2 of 3');
    await waitFor(() => expect(canvas.getByRole('tab', { name: 'main.ts' })).toHaveFocus());
    await userEvent.keyboard('{ArrowLeft}');
    await waitFor(() =>
      expect(canvas.getByRole('tab', { name: 'style.css unsaved', selected: true })).toHaveFocus(),
    );
    await userEvent.keyboard('{Delete}');
    await waitFor(() => expect(titles()).toEqual(['main.ts', 'README.md']));
    await waitFor(() =>
      expect(canvas.getByRole('tab', { name: 'main.ts', selected: true })).toHaveFocus(),
    );
  }),
};

/** Without room the row scrolls: with a swipe, the wheel, and while a tab is dragged to its edge. */
export const Many: StoryObj<Args> = {
  args: {
    items: Array.from({ length: 24 }, (_, n) => fileOf(`chapter-${String(n + 1)}.md`, n % 7 === 3)),
    selected: 'chapter-20.md',
  },
  render: (args) => <Editor {...args} />,
};

const PANES = ['left', 'right'] as const;
type Pane = (typeof PANES)[number];
const NAMES = { left: 'Left', right: 'Right' };

function Panes() {
  const [files, setFiles] = useState<Record<Pane, DocumentTab[]>>({
    left: ['main.ts', 'app.tsx', 'style.css'].map((title) => fileOf(title)),
    right: [fileOf('README.md', true), fileOf('notes.md')],
  });
  const [selected, setSelected] = useState<Record<Pane, string | undefined>>({
    left: 'main.ts',
    right: 'README.md',
  });
  const move = (ids: string[], to: { list: string; index: number }) => {
    const after = moveBetween(files, { ids, to });
    const chosen = (pane: Pane): string | undefined => {
      const isIn = (id: string | undefined) => after[pane].some((file) => file.id === id);
      if (pane === to.list && !files[pane].some((file) => file.id === ids[0])) return ids[0];
      return isIn(selected[pane]) ? selected[pane] : after[pane][0]?.id;
    };
    setFiles(after);
    setSelected({ left: chosen('left'), right: chosen('right') });
  };
  return (
    <DragArea
      onMove={({ ids, to }) => move(ids, to)}
      onDrop={({ ids, onto }) => move(ids, { list: onto, index: Infinity })}
      canDrop={(ids, to) =>
        !PANES.some((p) => p === to && files[p].some((f) => ids.includes(f.id)))
      }
    >
      <div
        style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '1rem' }}
      >
        {PANES.map((pane) => (
          <section key={pane} aria-label={NAMES[pane]} {...dropPlace(pane, NAMES[pane])}>
            <DocumentTabs
              id={pane}
              label={NAMES[pane]}
              items={files[pane]}
              selected={selected[pane]}
              onSelect={(id) => setSelected((now) => ({ ...now, [pane]: id }))}
              onClose={(id, next) => {
                setFiles((now) => ({ ...now, [pane]: now[pane].filter((file) => file.id !== id) }));
                setSelected((now) => ({ ...now, [pane]: next }));
              }}
            />
            <div style={{ minHeight: '10rem', padding: '1rem' }}>
              <View tabs={pane} selected={selected[pane]} />
            </div>
          </section>
        ))}
      </div>
    </DragArea>
  );
}
/** Two rows in one `DragArea`. A tab goes to the other row, or onto the text below it. */
export const Split: StoryObj<Args> = { render: () => <Panes /> };

/** The menu at the end does the same without dragging. */
export const Menu: StoryObj<Args> = {
  render: () => <Panes />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByLabelText('Actions for main.ts', { selector: 'summary' }));
    await userEvent.click(await canvas.findByRole('menuitem', { name: 'Move to Right' }));
    const right = canvas.getByRole('tablist', { name: 'Right' });
    await waitFor(() => expect(right.querySelectorAll('[role="tab"]')).toHaveLength(3));
    await expect(canvas.getByRole('tab', { name: 'main.ts', selected: true })).toBeVisible();
  }),
};

const KIND = 'application/x-najimu-tab';
/** Which window this is. */
const HERE = String(Math.random());

type Open = { files: DocumentTab[]; selected: string | undefined };
const without = ({ files, selected }: Open, gone: string): Open => {
  const rest = files.filter(({ id }) => id !== gone);
  return { files: rest, selected: selected === gone ? rest[0]?.id : selected };
};

function Windows() {
  const [open, setOpen] = useState<Open>({
    files: ['main.ts', 'style.css'].map((title) => fileOf(title)),
    selected: 'main.ts',
  });
  const { files, selected } = open;
  const [said, setSaid] = useState('Open this story in two windows, and drag a tab to the other.');
  const channelRef = useRef<BroadcastChannel | undefined>(undefined);
  useEffect(() => {
    // The window that took a tab says so: only then does it go from this one
    const channel = new BroadcastChannel(KIND);
    channel.addEventListener('message', ({ data }: MessageEvent<{ from: string; id: string }>) => {
      if (data.from !== HERE) return;
      setOpen((now) => without(now, data.id));
      setSaid(`${data.id} went to another window.`);
    });
    channelRef.current = channel;
    return () => channel.close();
  }, []);
  return (
    <Stack>
      <DocumentTabs
        id="window"
        label="Open files"
        items={files}
        selected={selected}
        onSelect={(id) => setOpen((now) => ({ ...now, selected: id }))}
        onOrder={(items) => setOpen((now) => ({ ...now, files: items }))}
        onClose={(id, next) => setOpen((now) => ({ ...without(now, id), selected: next }))}
        transfer={{
          type: KIND,
          data: ([id = '']) => `${HERE} ${id}`,
          onReceive: ({ data, to }) => {
            const [from, id] = data.split(' ');
            if (id === undefined || to === undefined) return;
            const others = files.filter((file) => file.id !== id);
            setOpen({ files: others.toSpliced(to.index, 0, fileOf(id)), selected: id });
            setSaid(`${id} came from another window.`);
            channelRef.current?.postMessage({ from, id });
          },
          onEnd: () => setSaid('It was let go outside of this row, or with Escape.'),
          onNewWindow: ([id = '']) => {
            setOpen((now) => without(now, id));
            setSaid(`Your app opens a window for ${id}.`);
          },
        }}
      />
      <View tabs="window" selected={selected} />
      <Muted>{said}</Muted>
    </Stack>
  );
}
/** `transfer` lets tabs go to other windows of the app. The window itself is opened by your app. */
export const OtherWindows: StoryObj<Args> = { render: () => <Windows /> };
