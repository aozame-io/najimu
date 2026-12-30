/** A long data table that shows only its first rows. */
import { afterEach, describe, expect, mock, test } from 'bun:test';

import { flush, setupDom } from '../../../../tests/support/dom';
import { all, clear, draw, one } from '../../../../tests/support/stage';
import type { Column, Sort } from '../../src/jsx/index';

setupDom();
const ui = await import('../../src/jsx/index');
afterEach(clear);

type Row = { id: string; size: number };
// Not in order: 3, 6, 2, 5, 1, 4, 0
const rows: Row[] = [3, 6, 2, 5, 1, 4, 0].map((size) => ({ id: `row${String(size)}`, size }));
const columns: Column<Row>[] = [
  { id: 'name', title: 'Name', cell: ({ id }) => id },
  {
    id: 'size',
    title: 'Size',
    value: ({ size }) => size,
    cell: ({ size }) => String(size),
    total: (found) => String(found.reduce((sum, { size }) => sum + size, 0)),
  },
];
const bySize: Sort = { column: 'size', direction: 'descending' };
const table = { label: 'Rows', columns, rows, showFirst: 3 };
const names = (): string[] => all('tbody th').map((el) => el.textContent);
const buttons = (): string[] => all('button').map((el) => el.textContent);
const press = async (): Promise<void> => {
  all('button')
    .find((el) => el.textContent === 'Load more')
    ?.click();
  await flush(60);
};

describe('showFirst', () => {
  test('shows the first of all rows once they are sorted, and as many again with each press', async () => {
    draw(ui.DataTable<Row>, { ...table, defaultSort: bySize });
    expect(names()).toEqual(['row6', 'row5', 'row4']);
    await press();
    expect(names()).toEqual(['row6', 'row5', 'row4', 'row3', 'row2', 'row1']);
    await press();
    expect(names()).toHaveLength(7);
    expect(buttons()).toEqual([]);
  });
  test('the total and the number of rows found are of all that pass the filters', () => {
    draw(ui.DataTable<Row>, { ...table, filters: { size: { min: 2 } } });
    expect(names()).toEqual(['row3', 'row6', 'row2']);
    expect(one('tfoot td').textContent).toBe('20');
    expect(one('[aria-hidden="true"]').textContent).toContain('5');
  });
  test('the box for all takes only the rows that show, and leaves what was chosen before', () => {
    const onSelect = mock((_ids: string[]): void => undefined);
    draw(ui.DataTable<Row>, { ...table, selected: ['row0'], onSelect });
    one('thead input').click();
    expect(onSelect).toHaveBeenCalledWith(['row0', 'row3', 'row6', 'row2']);
  });
  test('the app is asked for more only once all of its rows show', async () => {
    const onLoadMore = mock((): void => undefined);
    draw(ui.DataTable<Row>, { ...table, showFirst: 4, onLoadMore, more: 'button' as const });
    await press();
    expect(onLoadMore).toHaveBeenCalledTimes(0);
    expect(names()).toHaveLength(7);
    await press();
    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });
  test('why more did not come is said also while rows are held back', () => {
    draw(ui.DataTable<Row>, { ...table, error: 'No connection' });
    expect(all('[role="status"]').map((el) => el.textContent)).toContain('No connection');
  });
  test('a table that is shorter has no button', () => {
    draw(ui.DataTable<Row>, { ...table, showFirst: 7 });
    expect(names()).toHaveLength(7);
    expect(buttons()).toEqual([]);
  });
});
