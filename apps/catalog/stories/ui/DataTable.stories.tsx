/** @jsxImportSource #jsx */
import {
  Badge,
  DataTable,
  Empty,
  type Column,
  type DataTableProps,
  type Sort,
} from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, waitFor } from '@soroe/soroe/test';

import { useState } from '#jsx';

import { inEnglish } from '../shared/language';

type File = { id: string; name: string; size: number; state: 'Pass' | 'Fail'; changed: string };
const FILES: File[] = [
  { id: 'button', name: 'Button.tsx', size: 1204, state: 'Pass', changed: '2026-12-18' },
  { id: 'dialog', name: 'Dialog.tsx', size: 3560, state: 'Fail', changed: '2026-12-22' },
  { id: 'accordion', name: 'Accordion.tsx', size: 980, state: 'Pass', changed: '2026-11-30' },
  { id: 'menu', name: 'Menu.tsx', size: 2210, state: 'Pass', changed: '2026-12-20' },
  { id: 'tabs', name: 'Tabs.tsx', size: 1480, state: 'Fail', changed: '2026-12-03' },
];
const state: Column<File> = {
  id: 'state',
  title: 'State',
  cell: ({ state: now }) => <Badge tone={now === 'Pass' ? 'success' : 'danger'}>{now}</Badge>,
};
/** With `value`, the table sorts and filters by itself. */
const COLUMNS: Column<File>[] = [
  {
    id: 'name',
    title: 'Name',
    sortable: true,
    filter: 'text',
    value: (file) => file.name,
    cell: (file) => file.name,
  },
  {
    id: 'size',
    title: 'Bytes',
    sortable: true,
    filter: 'number',
    end: true,
    value: (file) => file.size,
    cell: (file) => String(file.size),
  },
  { ...state, filter: 'select', value: (file) => file.state },
  {
    id: 'changed',
    title: 'Changed',
    sortable: true,
    filter: 'date',
    nowrap: true,
    value: (file) => file.changed,
    cell: (file) => file.changed,
  },
];
/** Without it, the table only tells what the user asks for. */
const PLAIN: Column<File>[] = [
  { id: 'name', title: 'Name', sortable: true, cell: (file) => file.name },
  { id: 'size', title: 'Bytes', sortable: true, end: true, cell: (file) => String(file.size) },
  state,
];
/** What stands below, and what can be hidden. */
const EXTRA: Partial<Record<string, Partial<Column<File>>>> = {
  size: { total: (rows) => String(rows.reduce((sum, { size }) => sum + size, 0)) },
  changed: { hideable: true },
};
const MORE = COLUMNS.map((column): Column<File> => ({ ...column, ...EXTRA[column.id] }));
type Args = DataTableProps<File>;

/**
 * A table whose rows can be sorted, filtered and selected. To only show data, use `Table`.
 *
 * - Give a column a `value`, and the table sorts and filters by it. `filter` puts the filter in its head
 * - Without `value`, your app or server does it: listen to `onSort` and `onFilter`, and pass `rows` as they are to be shown
 * - The first column names the row. Align numbers to the end with `end`
 * - `total` on a column adds a last row, `details` lets a row open, and `hideable` lets the user hide a column
 * - With pages, what was selected on another page stays selected
 */
const meta: Meta<Args> = {
  title: 'Data/DataTable',
  id: 'components-datatable',
  component: DataTable,
  args: { label: 'Files', columns: COLUMNS, rows: FILES },
  argTypes: { columns: { control: false }, rows: { control: false } },
};
export default meta;

function Files(props: Args) {
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <DataTable
      {...props}
      selected={selected}
      onSelect={setSelected}
      selectLabel={({ name }) => `Choose ${name}`}
    />
  );
}

function ServerFiles(props: Args) {
  const [sort, setSort] = useState<Sort>({ column: 'name', direction: 'ascending' });
  const rows = props.rows.toSorted((a, b) => {
    const order = sort.column === 'size' ? a.size - b.size : a.name.localeCompare(b.name);
    return sort.direction === 'ascending' ? order : -order;
  });
  return <DataTable {...props} rows={rows} sort={sort} onSort={setSort} />;
}

const names = (canvas: { getAllByRole: (role: string) => HTMLElement[] }): (string | null)[] =>
  canvas.getAllByRole('rowheader').map((el) => el.textContent);

export const Default: StoryObj<Args> = {
  args: { defaultSort: { column: 'name', direction: 'ascending' } },
  render: (args) => <Files {...args} />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    await expect(names(canvas).slice(0, 2)).toEqual(['Accordion.tsx', 'Button.tsx']);
    await userEvent.click(canvas.getByRole('button', { name: 'Bytes' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Bytes' }));
    await waitFor(() => expect(names(canvas)[0]).toBe('Dialog.tsx'));
    await expect(canvas.getByRole('columnheader', { name: /Bytes/u })).toHaveAttribute(
      'aria-sort',
      'descending',
    );
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Choose Button.tsx' }));
    const all = canvas.getByRole('checkbox', { name: 'Choose all' });
    await waitFor(() => expect(all).toBePartiallyChecked());
  }),
};

/** The filter of a column opens from the button in its head. Below the table is how many rows are left. */
export const Filtered: StoryObj<Args> = {
  args: { defaultFilters: { state: { values: ['Fail'] } } },
  render: (args) => <Files {...args} />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    await expect(names(canvas)).toEqual(['Dialog.tsx', 'Tabs.tsx']);
    await expect(canvas.getByRole('button', { name: 'Filtered by State' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Clear filters' }));
    await waitFor(() => expect(names(canvas)).toHaveLength(5));
  }),
};

/** Sorted by the app, as a server would: the columns have no `value`. */
export const SortedByYou: StoryObj<Args> = {
  args: { columns: PLAIN },
  render: (args) => <ServerFiles {...args} />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Bytes' }));
    await waitFor(() => expect(names(canvas)[0]).toBe('Accordion.tsx'));
  }),
};
function PagedFiles(props: Args) {
  const [count, setCount] = useState(2);
  const [isLoading, setIsLoading] = useState(false);
  const load = (): void => {
    setIsLoading(true);
    setTimeout(() => {
      setCount(count + 2);
      setIsLoading(false);
    }, 300);
  };
  return (
    <DataTable
      {...props}
      rows={props.rows.slice(0, count)}
      loading={isLoading}
      onLoadMore={count < props.rows.length ? load : undefined}
    />
  );
}

/** The rows come part by part, here with a button. Sort and filter such a table on your server. */
export const LoadMoreButton: StoryObj<Args> = {
  args: { columns: PLAIN, more: 'button', noMore: 'No more files' },
  render: (args) => <PagedFiles {...args} />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Load more' }));
    await waitFor(() => expect(names(canvas)).toHaveLength(4));
  }),
};

/** `showFirst` holds back the rest of a long table. Sorting, the filters and the totals still go over all rows. */
export const ShowFirst: StoryObj<Args> = {
  args: { columns: MORE, showFirst: 2, defaultSort: { column: 'size', direction: 'descending' } },
  render: (args) => <Files {...args} />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    await expect(names(canvas)).toEqual(['Dialog.tsx', 'Menu.tsx', 'Total']);
    await expect(canvas.getByRole('cell', { name: '9434' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Load more' }));
    await waitFor(() => expect(names(canvas)).toHaveLength(5));
  }),
};

/** `pageSize` splits all rows into pages. Another order leads back to the first one. */
export const InPages: StoryObj<Args> = {
  args: { columns: MORE, pageSize: 2, defaultSort: { column: 'size', direction: 'descending' } },
  render: (args) => <Files {...args} />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    await expect(names(canvas)).toEqual(['Dialog.tsx', 'Menu.tsx', 'Total']);
    await userEvent.click(canvas.getByRole('button', { name: 'Next page' }));
    await waitFor(() => expect(names(canvas)).not.toContain('Menu.tsx'));
    await userEvent.click(canvas.getByRole('button', { name: 'Bytes' }));
    await expect(canvas.getByRole('button', { name: '1' })).toHaveAttribute('aria-current', 'page');
  }),
};

const THOUSANDS: File[] = Array.from({ length: 10_000 }, (_, i) => ({
  id: `file-${String(i)}`,
  name: `file-${String(i)}.tsx`,
  size: (i * 7919) % 10_000,
  state: i % 5 === 1 ? 'Fail' : 'Pass',
  changed: '2026-12-22',
}));

/** Of 10,000 rows only those near what is in sight are on the page. `wholeUpTo` says from how many rows on. */
export const ManyRows: StoryObj<Args> = {
  args: { rows: THOUSANDS },
  render: (args) => (
    <div style={{ height: '320px', overflow: 'auto' }}>
      <Files {...args} />
    </div>
  ),
  play: inEnglish(async ({ canvas, userEvent }) => {
    await waitFor(() => expect(names(canvas).length).toBeLessThan(100));
    await expect(canvas.getByRole('table')).toHaveAttribute('aria-rowcount', '10001');
    await userEvent.click(canvas.getByRole('button', { name: 'Bytes' }));
    await waitFor(() => expect(names(canvas)[0]).toBe('file-0.tsx'));
  }),
};

/** A last row, rows that open, and a column that can be hidden. */
export const TotalsAndDetails: StoryObj<Args> = {
  args: {
    columns: MORE,
    details: ({ name, changed }) => `${name} was last changed on ${changed}.`,
    detailsLabel: ({ name }) => `Details of ${name}`,
    defaultExpanded: ['dialog'],
  },
  render: (args) => <Files {...args} />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('rowheader', { name: 'Total' })).toBeVisible();
    await expect(canvas.getByRole('cell', { name: '9434' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Details of Menu.tsx' }));
    await expect(await canvas.findByText(/^Menu.tsx was/u)).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Columns' }));
    await userEvent.click(await canvas.findByRole('checkbox', { name: 'Changed' }));
    await waitFor(() =>
      expect(canvas.queryByRole('columnheader', { name: /Changed/u })).toBeNull(),
    );
  }),
};
export const NoRows: StoryObj<Args> = {
  args: { rows: [], empty: <Empty>No files yet</Empty> },
};
