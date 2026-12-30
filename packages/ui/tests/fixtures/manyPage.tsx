/** @jsxImportSource #jsx */
import { Board, DataGrid, LogView, TraceView } from '../../../dashboard/src/index';
import { FileBrowser, UploadList } from '../../../files/src/index';
import { TrackList } from '../../../media/src/index';
/** One kind of part at a time, very many of it. `many.test.ts` measures what a change to one costs. */
import {
  Accordion,
  AppLayout,
  DataTable,
  DatePicker,
  Disclosure,
  List,
  ListBox,
  Menu,
  MenuItem,
  NavList,
  SortableList,
  SwipeActions,
  Tree,
  type Column,
} from '../../src/jsx/index';

type UseState = <T>(first: T) => [T, (next: T) => void];
type Row = { id: string; title: string; name: string; size: number; column: string };

const noop = (): void => undefined;
const listOf = <T,>(count: number, make: (at: number) => T): T[] =>
  Array.from({ length: count }, (_, i) => make(i));
const rowsOf = (count: number): Row[] =>
  listOf(count, (i) => ({
    id: `r${i}`,
    title: `Row ${i}`,
    name: `Row ${i}`,
    size: i % 97,
    column: ['a', 'b', 'c'][i % 3] ?? 'a',
  }));
const MANY = rowsOf(2000);
const SOME = rowsOf(1000);
const HUGE = rowsOf(10_000);
const FEW = rowsOf(20);
const FIELDS = { host: 'tyo-01' };
const TREE = listOf(80, (i) => ({
  id: `t${i}`,
  title: `Folder ${i}`,
  children: listOf(24, (j) => ({ id: `t${i}-${j}`, title: `File ${j}` })),
}));
const OPEN = TREE.map(({ id }) => id);
const COLUMNS: Column<Row>[] = [
  {
    id: 'title',
    title: 'Title',
    sortable: true,
    value: ({ title }) => title,
    cell: ({ title }) => title,
  },
  {
    id: 'size',
    title: 'Size',
    sortable: true,
    value: ({ size }) => size,
    cell: ({ size }) => size,
  },
  { id: 'column', title: 'Kind', filter: 'select', cell: ({ column }) => column },
];
const CELLS = ['a', 'b', 'c', 'd'].map((id) => ({
  id,
  title: id,
  value: ({ title }: Row) => title,
  edit: 'text' as const,
}));
const DELETE = [{ label: 'Delete', onClick: noop }];
const LANES = ['a', 'b', 'c'].map((id) => ({ id, title: id }));

/** The sixth one says how many times it was changed. */
const changed = (rows: readonly Row[], times: number): readonly Row[] =>
  times === 0
    ? rows
    : rows.map((row, i) =>
        i === 5 ? { ...row, title: `Changed ${times}`, name: `Changed ${times}` } : row,
      );

const PARTS = {
  table: (times: number) => (
    <DataTable
      label="x"
      columns={COLUMNS}
      rows={changed(MANY, times)}
      wholeUpTo={Infinity}
      selected={[]}
      onSelect={noop}
    />
  ),
  /** Only the rows near what is in sight are on the page. */
  longTable: (times: number) => (
    <DataTable
      label="x"
      columns={COLUMNS}
      rows={changed(HUGE, times)}
      selected={[]}
      onSelect={noop}
    />
  ),
  tables: (times: number) =>
    listOf(100, (i) => (
      <DataTable key={i} label="x" columns={COLUMNS} rows={i === 5 ? changed(FEW, times) : FEW} />
    )),
  grid: (times: number) => (
    <DataGrid label="x" columns={CELLS} rows={changed(SOME, times)} onEdit={noop} />
  ),
  files: (times: number) => (
    <FileBrowser label="x" items={changed(SOME, times)} selected={[]} onSelect={noop} />
  ),
  accordion: (times: number) => (
    <Accordion>
      {listOf(1000, (i) => (
        <Disclosure key={i} title={i === 5 ? `Changed ${times}` : `Title ${i}`}>
          <p>Some text</p>
        </Disclosure>
      ))}
    </Accordion>
  ),
  tablesInAccordion: (times: number) => (
    <Accordion>
      {listOf(100, (i) => (
        <Disclosure key={i} title={`Title ${i}`}>
          <DataTable label="x" columns={COLUMNS} rows={i === 5 ? changed(FEW, times) : FEW} />
        </Disclosure>
      ))}
    </Accordion>
  ),
  list: (times: number) => (
    <List label="x" items={changed(MANY, times)}>
      {({ title }) => title}
    </List>
  ),
  menus: (times: number) => (
    <List
      label="x"
      items={changed(SOME, times)}
      actions={() => (
        <Menu label="More">
          <MenuItem title="Open" onClick={noop} />
          <MenuItem title="Delete" onClick={noop} />
        </Menu>
      )}
    >
      {({ title }) => title}
    </List>
  ),
  listBox: (times: number) => (
    <ListBox label="x" items={changed(MANY, times)} value={undefined} onChange={noop} />
  ),
  tree: (times: number) => (
    <Tree
      label="x"
      items={TREE}
      expanded={OPEN}
      onExpand={noop}
      selected={`t${times}`}
      onSelect={noop}
    />
  ),
  datePickers: (times: number) =>
    listOf(200, (i) => (
      <DatePicker
        key={i}
        aria-label="Day"
        value={i === 5 ? `2026-12-${10 + times}` : '2026-12-01'}
        onChange={noop}
      />
    )),
  sortable: (times: number) => (
    <SortableList label="x" items={changed(SOME, times)} onOrder={noop} />
  ),
  logView: (times: number) => (
    <LogView
      label="x"
      lines={changed(MANY, times).map(({ id, title }) => ({
        id,
        at: '2026-12-22T09:30:15',
        level: 'info',
        text: title,
        fields: FIELDS,
      }))}
      onFind={() => undefined}
    />
  ),
  traceView: (times: number) => (
    <TraceView
      label="x"
      spans={changed(SOME, times).map(({ id, name }, i) => ({ id, name, start: i, duration: 9 }))}
      onSelect={() => undefined}
    />
  ),
  uploads: (times: number) => (
    <UploadList
      label="x"
      items={SOME.map(({ id, name }, i) => ({
        id,
        name,
        busy: true,
        progress: i === 5 ? times / 10 : 0,
      }))}
      onCancel={() => undefined}
    />
  ),
  tracks: (times: number) => (
    <TrackList
      label="x"
      tracks={SOME.map(({ id, title }) => ({ id, title, src: 'x.mp3' }))}
      current={`r${times}`}
      onPlay={() => undefined}
    />
  ),
  swipe: (times: number) => (
    <List label="x" items={changed(SOME, times)}>
      {({ title }) => (
        <SwipeActions label="More" actions={DELETE}>
          {title}
        </SwipeActions>
      )}
    </List>
  ),
  /** The rows are plain ones: `many.test.ts` puts another beside them. */
  layout: () => (
    <AppLayout title="x" nav={<NavList label="Pages" items={[{ href: '#x', title: 'x' }]} />}>
      {MANY.map(({ id, title }) => (
        <p key={id}>
          <b>{title}</b> <i>{id}</i> <span>{title}</span> <span>{id}</span>
        </p>
      ))}
    </AppLayout>
  ),
  board: (times: number) => (
    <Board label="x" columns={LANES} items={changed(SOME, times)} onMove={noop} />
  ),
};

export function createPage(useState: UseState) {
  return function Page() {
    const [part, setPart] = useState<keyof typeof PARTS | undefined>(undefined);
    const [times, setTimes] = useState(0);
    return (
      <main>
        {Object.keys(PARTS).map((name) => (
          <button
            key={name}
            id={`show-${name}`}
            type="button"
            onClick={() => {
              setTimes(0);
              setPart(name as keyof typeof PARTS);
            }}
          >
            {name}
          </button>
        ))}
        <button id="change" type="button" onClick={() => setTimes(times + 1)}>
          Change
        </button>
        <div id="many">{part === undefined ? null : PARTS[part](times)}</div>
        <output>{`${part ?? ''} ${times}`}</output>
      </main>
    );
  };
}
