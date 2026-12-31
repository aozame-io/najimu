/** A data table that shows its rows in pages, and the pages as buttons. */
import { afterEach, describe, expect, mock, test } from 'bun:test';

import { flush, setupDom } from '../../../../tests/support/dom';
import { all, clear, draw, one } from '../../../../tests/support/stage';
import type { Column } from '../../src/jsx/index';

setupDom();
const ui = await import('../../src/jsx/index');
afterEach(clear);

type Row = { id: number; size: number };
const rows: Row[] = [3, 6, 2, 5, 1, 4, 0].map((size) => ({ id: size + 10, size }));
const columns: Column<Row>[] = [
  { id: 'name', title: 'Name', cell: ({ id }) => id },
  {
    id: 'size',
    title: 'Size',
    sortable: true,
    value: ({ size }) => size,
    cell: ({ size }) => size,
    total: (found) => found.reduce((sum, { size }) => sum + size, 0),
  },
];
const table = { label: 'Rows', columns, rows, pageSize: 3 };
const names = (): string[] => all('tbody th').map((el) => el.textContent);
const current = (): string => one('[aria-current="page"]').textContent;
const press = async (selector: string): Promise<void> => {
  one(selector).click();
  await flush(60);
};
const NEXT = '[aria-label="Next page"]';

describe('pageSize', () => {
  test('sorts all rows before it takes a page of them, and another order starts at the first page', async () => {
    draw(ui.DataTable<Row>, table);
    expect(names()).toEqual(['13', '16', '12']);
    await press(NEXT);
    expect(names()).toEqual(['15', '11', '14']);
    expect(all('[role="status"]').map((el) => el.textContent)).toContain('2 of 3');
    await press('thead button');
    expect(names()).toEqual(['10', '11', '12']);
    expect(current()).toBe('1');
    expect(one('tfoot td').textContent).toBe('21');
  });
  test('the last page has what is left, and no way further', async () => {
    draw(ui.DataTable<Row>, table);
    await press(NEXT);
    await press(NEXT);
    expect(names()).toEqual(['10']);
    expect(one(NEXT).getAttribute('aria-disabled')).toBe('true');
    await press(NEXT);
    expect(current()).toBe('3');
  });
  test('goes to the last page there is when the rows get fewer', async () => {
    draw(ui.DataTable<Row>, table);
    await press(NEXT);
    await press(NEXT);
    draw(ui.DataTable<Row>, { ...table, rows: rows.slice(0, 5) });
    await flush(60);
    expect(names()).toEqual(['15', '11']);
    expect(current()).toBe('2');
  });
  test('rows that fit on one page have no ways to others, also with no rows', () => {
    draw(ui.DataTable<Row>, { ...table, pageSize: 7 });
    expect(all('nav')).toEqual([]);
    clear();
    draw(ui.DataTable<Row>, { ...table, rows: [] });
    expect(all('nav')).toEqual([]);
  });
  test('a number as the id of a row is chosen as a text, and what was chosen elsewhere stays', () => {
    const onSelect = mock((_ids: string[]): void => undefined);
    draw(ui.DataTable<Row>, { ...table, selected: ['10', '16'], onSelect });
    expect(all('tbody input:checked')).toHaveLength(1);
    one('tbody input').click();
    expect(onSelect).toHaveBeenLastCalledWith(['10', '16', '13']);
    one('thead input').click();
    expect(onSelect).toHaveBeenLastCalledWith(['10', '13', '16', '12']);
  });
  test('the table itself has the name', () => {
    draw(ui.DataTable<Row>, table);
    expect(one('table').getAttribute('aria-label')).toBe('Rows');
  });
});

describe('Pagination without addresses', () => {
  test('has buttons that say which page was pressed', () => {
    const onChange = mock((_page: number): void => undefined);
    draw(ui.Pagination, { label: 'Pages', page: 1, count: 3, onChange });
    expect(all('nav a')).toEqual([]);
    // Only the way before the first page: the look goes by the attribute, also with `false`
    expect(all('nav [aria-disabled]')).toHaveLength(1);
    one('[aria-label="Previous page"]').click();
    expect(onChange).toHaveBeenCalledTimes(0);
    one(NEXT).click();
    expect(onChange).toHaveBeenLastCalledWith(2);
  });
});
