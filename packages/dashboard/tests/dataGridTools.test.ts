/** What is around the cells of a data grid: titles to sort by, and a button that adds a row. */
import { afterEach, expect, mock, test } from 'bun:test';

import { flush, setupDom, waitFor } from '../../../tests/support/dom';
import { all, clear, draw, one } from '../../../tests/support/stage';
import type { Sort } from '../../ui/src/jsx/index';
import type { DataGridProps } from '../src/index';

setupDom();
const { jsx } = await import('../../../tests/support/preact');
const { useState } = await import('#jsx');
const ui = await import('../src/index');

afterEach(clear);

type Item = { id: string; name: string; state: string; count: string };
type Props = DataGridProps<Item>;
const STATES = [
  { id: 'in', title: 'In stock' },
  { id: 'out', title: 'Sold out' },
] as const;
const COLUMNS: Props['columns'] = [
  { id: 'name', title: 'Name', value: ({ name }) => name, edit: 'text' },
  {
    id: 'state',
    title: 'State',
    value: ({ state }) => state,
    cell: ({ state }) => STATES.find(({ id }) => id === state)?.title,
    edit: STATES,
  },
  { id: 'count', title: 'Count', value: ({ count }) => count, edit: 'number', end: true },
  { id: 'double', title: 'Double', value: ({ count }) => String(Number(count) * 2) },
];
const ITEMS: readonly Item[] = [
  { id: 'a', name: 'Beans', state: 'in', count: '12' },
  { id: 'b', name: 'Milk', state: 'out', count: '0' },
];

const stock: Props = { label: 'Stock', columns: COLUMNS, rows: ITEMS, onEdit: () => undefined };

test('has a button in the title of a column to sort by, and says how it is sorted', async () => {
  const onSort = mock((_sort: Sort): void => undefined);
  const columns = COLUMNS.map((column) => ({ sortable: true, ...column }));
  draw<Props>(ui.DataGrid<Item>, {
    ...stock,
    columns,
    onSort,
    sort: { column: 'name', direction: 'ascending' },
  });
  expect(all('thead th').map((el) => el.getAttribute('aria-sort'))).toEqual([
    'ascending',
    null,
    null,
    null,
  ]);
  all('thead button').forEach((el) => el.click());
  expect(onSort.mock.calls.map(([{ column, direction }]) => `${column} ${direction}`)).toEqual([
    'name descending',
    'state ascending',
    'count ascending',
    'double ascending',
  ]);
  // Without `onSort` there is nothing to press
  draw<Props>(ui.DataGrid<Item>, {
    ...stock,
    columns,
  });
  expect(all('thead button')).toEqual([]);
});

test('has a button that adds a row, which gets the focus wherever it is', async () => {
  draw<Props>(ui.DataGrid<Item>, stock);
  expect(all('button')).toEqual([]);
  function Adding() {
    const [rows, setRows] = useState(ITEMS);
    const add = (): void =>
      setRows((now) => [{ id: 'c', name: 'Tea', state: 'in', count: '1' }, ...now]);
    return jsx(ui.DataGrid<Item>, {
      label: 'Stock',
      columns: COLUMNS.toReversed(),
      rows,
      onEdit: () => undefined,
      // The server takes a moment
      onAdd: () => {
        setTimeout(add, 20);
      },
    });
  }
  draw(Adding, {});
  await flush(60);
  const button = one('button');
  expect(button.textContent.trim()).toBe('Add a row');
  button.focus();
  button.click();
  await waitFor(() => document.activeElement?.closest('tbody tr') instanceof HTMLElement);
  // The first column that can be edited, not the total before it
  expect(document.activeElement?.closest('tr')?.lastElementChild?.textContent).toBe('Tea');
  expect(document.activeElement?.textContent).toBe('1');
});
