/** @jsxImportSource #jsx */
import { ComponentIcon, EllipsisIcon, FileIcon, FileTextIcon, FolderIcon } from '@najimu/icons';
import {
  Badge,
  Dot,
  Menu,
  MenuItem,
  Tree,
  type TreeItem,
  type TreeProps,
  type TreeRow,
} from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, fn, waitFor } from '@soroe/soroe/test';

import { useState } from '#jsx';

import { inEnglish } from '../shared/language';

const FILES: TreeItem[] = [
  {
    id: 'src',
    title: 'src',
    icon: <FolderIcon />,
    children: [
      {
        id: 'src/jsx',
        title: 'jsx',
        icon: <FolderIcon />,
        children: [{ id: 'src/jsx/button', title: 'button.tsx', icon: <FileIcon /> }],
      },
      { id: 'src/keys', title: 'keys.ts', icon: <FileIcon /> },
    ],
  },
  { id: 'docs', title: 'docs', icon: <FolderIcon />, children: [] },
  { id: 'readme', title: 'README.md', icon: <FileTextIcon /> },
];

/**
 * Things in things, like folders.
 *
 * - The right arrow opens and goes in, the left arrow closes and goes out. Up, down, Home, End and
 *   the first letters of a title move too
 * - The Tab key stops at one place only
 * - For a plain list of places to go, use `NavList`
 * - An item takes `href`, a `mark`, `actions` and headings (`section`), as in a `NavList`
 * - Draw your own rows with `children`. If a row has links or buttons, Enter presses the first
 * - Thousands of rows are fine: what is in view comes first, the rest right after, so find in page
 *   works. With more than 2,000 rows open, only those near what is in view are on the page: add a
 *   field to filter
 * - Content that is fetched when a folder is opened: `loading` and `error` of the item say how it goes
 */
const meta: Meta<TreeProps> = {
  title: 'Data/Tree',
  id: 'components-tree',
  component: Tree,
  args: { label: 'Files', items: FILES, expanded: ['src'], selected: 'src/keys' },
  argTypes: { items: { control: false } },
};
export default meta;

function Files({ expanded: first, selected: chosen, ...props }: TreeProps) {
  const [expanded, setExpanded] = useState([...first]);
  const [selected, setSelected] = useState(chosen);
  return (
    <Tree
      {...props}
      expanded={expanded}
      onExpand={setExpanded}
      selected={selected}
      onSelect={setSelected}
    />
  );
}

export const Default: StoryObj<TreeProps> = {
  render: (args) => <Files {...args} />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    const item = (name: string) => canvas.getByRole('treeitem', { name });
    await userEvent.tab();
    await expect(item('keys.ts')).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    await waitFor(() => expect(item('jsx')).toHaveFocus());
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(item('jsx')).toHaveAttribute('aria-expanded', 'true'));
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(item('button.tsx')).toHaveFocus());
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(item('button.tsx')).toHaveAttribute('aria-selected', 'true'));
    await userEvent.click(canvas.getByText('docs'));
    await waitFor(() => expect(item('docs')).toHaveAttribute('aria-expanded', 'true'));
  }),
};

/** A row may have a mark or links in it. `nameId` goes on the element that names the row. */
const drawRow = ({ item, level }: TreeRow) => (
  <span
    style={{ display: 'flex', gap: 8, alignItems: 'center', paddingInlineStart: level * 16 - 8 }}
  >
    <a id={`name-${item.id}`} href={`#${item.id}`} tabIndex={-1}>
      {item.title}
    </a>
    {item.children === undefined ? <Dot tone="success" /> : null}
  </span>
);

export const OwnContent: StoryObj<TreeProps> = {
  render: (args) => (
    <Files {...args} nameId={({ id }) => `name-${id}`}>
      {drawRow}
    </Files>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('treeitem', { name: 'keys.ts' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(location.hash).toBe('#src/keys'));
  },
};

const actionsFor = (name: string) => (
  <Menu label={`Actions for ${name}`} icon={<EllipsisIcon />} size="s" align="end">
    <MenuItem title="Copy the link" />
    <MenuItem title="Rename" />
  </Menu>
);
const page = (id: string, title: string, tone: 'success' | 'danger'): TreeItem => ({
  id,
  title,
  href: `#${id}`,
  icon: <FileIcon />,
  mark: <Badge tone={tone}>{tone === 'success' ? 'Passed' : 'Failed'}</Badge>,
  actions: actionsFor(title),
});
const PARTS: TreeItem[] = [
  {
    id: 'forms',
    title: 'Forms',
    section: true,
    children: [
      {
        ...page('button', 'Button', 'danger'),
        icon: <ComponentIcon />,
        children: [page('small', 'Small', 'success'), page('busy', 'Busy', 'danger')],
      },
      page('field', 'Text field', 'success'),
    ],
  },
  {
    id: 'data',
    title: 'Data',
    section: true,
    children: [page('table', 'Table', 'success')],
  },
];

/**
 * The title is a link, with a mark and buttons after it, and headings are over the rows. The arrows go
 * from row to row and pass the headings by. Enter opens the link, and Tab goes on to the buttons.
 */
export const WithActions: StoryObj<TreeProps> = {
  args: { label: 'Parts', items: PARTS, expanded: ['button'], selected: 'small' },
  render: (args) => <Files {...args} />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    const item = (name: string) => canvas.getByRole('treeitem', { name });
    await expect(canvas.getByRole('group', { name: 'Data' })).toContainElement(
      item('Table Passed'),
    );
    await userEvent.tab();
    await expect(item('Small Passed')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(location.hash).toBe('#small'));
    await userEvent.tab();
    const button = canvas.getByTitle('Actions for Small');
    await expect(button).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    const copy = item('Small Passed').querySelector('[role="menuitem"]');
    await waitFor(() => expect(copy).toHaveFocus());
    await userEvent.keyboard('{Escape}');
    await expect(button).toHaveFocus();
    item('Small Passed').focus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
    await waitFor(() => expect(item('Table Passed')).toHaveFocus());
  }),
};

/** More than 2,000: only those near what is in view are drawn. The accessibility check of all rows grows with their square: 5,500 took 12 seconds. */
const MANY: TreeItem[] = Array.from({ length: 200 }, (_, i) => ({
  id: `c${String(i)}`,
  title: `Component ${String(i)}`,
  icon: <ComponentIcon />,
  children: Array.from({ length: 10 }, (__, k) => ({
    id: `c${String(i)}-${String(k)}`,
    title: `Story ${String(i)}.${String(k)}`,
    icon: <FileIcon />,
  })),
}));

export const Thousands: StoryObj<TreeProps> = {
  args: { label: 'Stories', items: MANY, expanded: MANY.map(({ id }) => id), selected: 'c0-0' },
  render: (args) => <Files {...args} />,
  parameters: {
    // On 5,500 rows these two take 12 seconds. The rows are those of `Default`, which has them checked
    a11y: { rules: { 'color-contrast': { enabled: false }, 'target-size': { enabled: false } } },
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard('{End}');
    // A busy machine takes longer than the usual second
    const slow = { timeout: 10_000 };
    await waitFor(() => expect(document.activeElement).toHaveTextContent('Story 199.9'), slow);
    const tree = canvas.getByRole('tree');
    await expect(tree.querySelectorAll('[role="treeitem"]').length).toBeLessThan(400);
    // Somewhere in the middle, where nobody was: the rows come as it gets into view
    const row = 36;
    const { top } = tree.getBoundingClientRect();
    scrollBy({ top: top + 1100 * row, behavior: 'instant' });
    const inView = () => document.elementFromPoint(tree.getBoundingClientRect().left + 40, 100);
    await waitFor(() => expect(inView()?.closest('[role="treeitem"]')).not.toBeNull(), slow);
    // Those that went out of view do not pile up
    await expect(tree.querySelectorAll('[role="treeitem"]').length).toBeLessThan(500);
  },
};

/**
 * Folders that are fetched when they are opened. `onExpand` gets the id of the folder. Give it
 * `children: []` and `loading` until its content is there, or `error`. The arrows reach the line that
 * says so, and Enter on it calls `onRetryItem`.
 */
export const OnDemand: StoryObj<TreeProps> = {
  args: {
    items: [
      { id: 'src', title: 'src', icon: <FolderIcon />, children: [], loading: true },
      {
        id: 'docs',
        title: 'docs',
        icon: <FolderIcon />,
        children: [],
        error: 'The folder could not be loaded.',
      },
      { id: 'tests', title: 'tests', icon: <FolderIcon />, children: [] },
    ],
    expanded: ['src', 'docs'],
    selected: 'docs',
    onRetryItem: fn(),
  },
  render: (args) => <Files {...args} />,
  play: inEnglish(async ({ args, canvas, userEvent }) => {
    const docs = canvas.getByRole('treeitem', { name: 'docs' });
    await expect(canvas.getByRole('status')).toHaveTextContent('src: Loading');
    await userEvent.tab();
    await expect(docs).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(document.activeElement).toHaveTextContent('Try again'));
    await userEvent.keyboard('{Enter}');
    await expect(args.onRetryItem).toHaveBeenCalledWith('docs');
    await waitFor(() => expect(docs).toHaveFocus());
  }),
};
