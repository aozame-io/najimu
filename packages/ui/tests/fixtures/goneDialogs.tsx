/** @jsxImportSource #jsx */
import { FilePreview } from '../../../files/src/index';
import { Gallery } from '../../../media/src/index';
/**
 * What lies over the page and is drawn only while it is asked for: the app takes it away while it is
 * still open. `goneDialogs.test.ts` looks where the focus is then.
 */
import {
  BusyArea,
  Button,
  CommandPalette,
  ConfirmDialog,
  Dialog,
  DialogActions,
  Drawer,
} from '../../src/jsx/index';

type UseState = <T>(first: T) => [T, (next: T) => void];
type Leave = () => void;

const ASKS = { title: 'Delete “Report”?', description: 'For good.', confirmLabel: 'Delete' };
const PICTURE = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg"/%3E';

const PARTS = {
  confirm: (leave: Leave) => <ConfirmDialog open {...ASKS} onCancel={leave} onConfirm={leave} />,
  confirmClosed: (leave: Leave) => <ConfirmDialog open {...ASKS} onClose={leave} />,
  dialog: (leave: Leave) => (
    <Dialog open title="Rename" onClose={leave}>
      <DialogActions>
        <Button onClick={leave}>Done</Button>
      </DialogActions>
    </Dialog>
  ),
  drawer: (leave: Leave) => (
    <Drawer open side="bottom" title="Filters" onClose={leave}>
      <Button onClick={leave}>Done</Button>
    </Drawer>
  ),
  palette: (leave: Leave) => (
    <CommandPalette
      open
      title="Commands"
      searchLabel="Find a command"
      commands={[{ id: 'done', title: 'Done', onClick: leave }]}
      onClose={leave}
    />
  ),
  file: (leave: Leave) => (
    <FilePreview
      items={[{ id: 'a', name: 'a.txt' }]}
      current="a"
      onCurrent={leave}
      actions={() => <Button onClick={leave}>Done</Button>}
    >
      {() => 'Text'}
    </FilePreview>
  ),
  busy: (leave: Leave) => <BusyArea busy page label="Saving" onCancel={leave} cancelLabel="Done" />,
};
const NAMES = Object.keys(PARTS) as (keyof typeof PARTS)[];

export function createPage(useState: UseState) {
  return function Page() {
    const [part, setPart] = useState<keyof typeof PARTS | undefined>(undefined);
    const [hasGallery, setHasGallery] = useState(true);
    const [times, setTimes] = useState(0);
    const leave = (): void => {
      setTimes(times + 1);
      setPart(undefined);
    };
    return (
      <main>
        {NAMES.map((name) => (
          <button key={name} id={name} type="button" onClick={() => setPart(name)}>
            {name}
          </button>
        ))}
        <button id="no-gallery" type="button" onClick={() => setHasGallery(false)}>
          No gallery
        </button>
        {part === undefined ? null : PARTS[part](leave)}
        {hasGallery ? <Gallery label="Photos" pictures={[{ src: PICTURE, alt: 'A' }]} /> : null}
        <output>{JSON.stringify([part ?? null, times])}</output>
      </main>
    );
  };
}
