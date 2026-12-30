/** @jsxImportSource #jsx */
/** A table with many rows. `longTable.test.ts` scrolls, chooses, sorts and prints it. */
import { DataTable, type Column } from '../../src/jsx/index';

type UseState = <T>(first: T) => [T, (next: T) => void];
type Row = { id: string; name: string; size: number };

/** Every seventh name wraps in a narrow window, so that the rows are not of one height. */
const ROWS: Row[] = Array.from({ length: 10_000 }, (_, i) => ({
  id: `r${String(i)}`,
  name: `Row ${String(i)}${i % 7 === 3 ? ' with a name that is a good deal longer than the others have' : ''}`,
  size: (i * 7919) % 10_000,
}));

const COLUMNS: Column<Row>[] = [
  { id: 'name', title: 'Name', cell: ({ name }) => name },
  {
    id: 'size',
    title: 'Size',
    sortable: true,
    value: ({ size }) => size,
    cell: ({ size }) => size,
    total: (rows) => rows.length,
  },
  {
    id: 'edit',
    title: 'Edit',
    cell: ({ id }) => <button type="button">{`Edit ${id}`}</button>,
  },
];
const about = ({ id }: Row) => <p>{`About ${id}`}</p>;

export function createPage(useState: UseState) {
  return function Page() {
    const [selected, setSelected] = useState<string[]>([]);
    const [count, setCount] = useState(10_000);
    const [isOpen, setIsOpen] = useState(true);
    const [inBox, setInBox] = useState(false);
    return (
      <main>
        <button id="count" type="button" onClick={() => setCount(count === 10_000 ? 150 : 10_000)}>
          Count
        </button>
        <button id="above" type="button" onClick={() => setIsOpen(!isOpen)}>
          Above
        </button>
        <button id="box" type="button" onClick={() => setInBox(!inBox)}>
          Box
        </button>
        {isOpen ? <div id="over" style={{ height: '1500px' }} /> : null}
        <div id="frame" style={inBox ? { height: '400px', overflow: 'auto' } : {}}>
          <DataTable
            label="Rows"
            columns={COLUMNS}
            rows={ROWS.slice(0, count)}
            selected={selected}
            onSelect={setSelected}
            selectLabel={({ id }) => `Choose ${id}`}
            details={about}
          />
        </div>
        <output>{selected.join(' ')}</output>
      </main>
    );
  };
}
