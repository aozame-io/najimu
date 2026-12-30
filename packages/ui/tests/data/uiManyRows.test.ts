/** Many rows, and many parts on one page: what did not change is not drawn again, and stays right. */
import { afterEach, beforeEach, describe, expect, mock, test } from 'bun:test';

import { flush, setupDom, waitFor } from '../../../../tests/support/dom';
import { countDrawn } from '../../../../tests/support/drawn';
import { togglePopover } from '../../../../tests/support/popovers';
import { jsx } from '../../../../tests/support/preact';
import { all, clear, draw, one } from '../../../../tests/support/stage';
import type { Column } from '../../src/jsx/index';

setupDom();
const { useState } = await import('#jsx');
const ui = await import('../../src/jsx/index');
const { createKept } = await import('../../src/jsx/lists/useKept');

beforeEach(() => {
  Object.assign(HTMLElement.prototype, { showPopover() {}, hidePopover() {} });
});
afterEach(async () => {
  await flush(60);
  clear();
});

type Row = { id: string; title: string; size: number };
const MANY = 1000;
const rowsOf = (count: number): Row[] =>
  Array.from({ length: count }, (_, i) => ({ id: `r${i}`, title: `Row ${i}`, size: i % 7 }));
const ROWS = rowsOf(MANY);
const columns: Column<Row>[] = [
  { id: 'title', title: 'Title', value: ({ title }) => title, cell: ({ title }) => title },
  { id: 'size', title: 'Size', value: ({ size }) => size, cell: ({ size }) => size },
];
// All of them are on the page: what one that changes costs. `longTable.test.ts` has the tables that leave some out
const table = { label: 'Rows', columns, rows: ROWS, locale: 'en', wholeUpTo: Infinity };
const texts = (): string[] => all('tbody tr').map((row) => row.textContent);

describe('what is kept from the last time', () => {
  test('is the same object while nothing in it changed, and is forgotten when it is gone', () => {
    const next = createKept<object>();
    const view = (from: readonly unknown[], id = 'a'): object => next()(id, from, () => ({}));
    const first = view([1, Number.NaN]);
    expect(view([1, Number.NaN])).toBe(first);
    expect(view([1, 2])).not.toBe(first);
    expect(view([1])).not.toBe(first);
    const last = view([1]);
    view([1], 'b'); // a time without `a`
    expect(view([1])).not.toBe(last);
  });
});

describe('a table with a thousand rows', () => {
  test('one row that changes is the only one that is drawn', async () => {
    draw(ui.DataTable<Row>, table);
    await flush(60);
    const [first, second] = all('tbody tr');
    const rows = ROWS.with(1, { id: 'r1', title: 'New', size: 9 });
    // Each row is looked at, and what is in it is not: that is seven times as much
    expect(await countDrawn(() => draw(ui.DataTable<Row>, { ...table, rows }))).toBeLessThan(
      MANY * 2.5,
    );
    expect(texts().slice(0, 3)).toEqual(['Row 00', 'New9', 'Row 22']);
    expect(all('tbody tr').slice(0, 2)).toEqual([first, second] as HTMLElement[]);
  });
  test('an item that the app changes in place shows, though it is the same object', async () => {
    const rows = rowsOf(3);
    draw(ui.DataTable<Row>, { ...table, rows });
    Object.assign(rows[1] ?? {}, { title: 'In place' });
    draw(ui.DataTable<Row>, { ...table, rows });
    expect(texts()).toEqual(['Row 00', 'In place1', 'Row 22']);
  });
  test('choosing one draws that one, and each choice counts on the one before', async () => {
    const told = mock((_ids: string[]): void => undefined);
    const App = () => {
      const [selected, setSelected] = useState<string[]>([]);
      const onSelect = (ids: string[]): void => {
        told(ids);
        setSelected(ids);
      };
      return jsx(ui.DataTable<Row>, { ...table, selected, onSelect });
    };
    draw(App, {});
    await flush(60);
    const press = (at: number) => () => all('tbody input')[at]?.click();
    expect(await countDrawn(press(3))).toBeLessThan(MANY * 2.5);
    // This row was drawn when nothing was chosen, and was kept since
    await countDrawn(press(5));
    await countDrawn(press(3));
    expect(told.mock.calls).toEqual([[['r3']], [['r3', 'r5']], [['r5']]]);
    expect(all('tbody input:checked')).toHaveLength(1);
  });
  test('kept rows go to their place when the order changes, and come back after a filter', async () => {
    draw(ui.DataTable<Row>, { ...table, rows: ROWS.slice(0, 4) });
    const byId = new Map(all('tbody tr').map((row) => [row.textContent, row]));
    const sort = { column: 'title', direction: 'descending' } as const;
    draw(ui.DataTable<Row>, { ...table, rows: ROWS.slice(0, 4), sort });
    expect(texts()).toEqual(['Row 33', 'Row 22', 'Row 11', 'Row 00']);
    expect(all('tbody tr').map((row) => byId.get(row.textContent) === row)).not.toContain(false);
    draw(ui.DataTable<Row>, { ...table, rows: ROWS.slice(0, 2) });
    draw(ui.DataTable<Row>, { ...table, rows: ROWS.slice(0, 4) });
    expect(texts()).toEqual(['Row 00', 'Row 11', 'Row 22', 'Row 33']);
  });
  test('another set of columns is drawn in every row', () => {
    draw(ui.DataTable<Row>, { ...table, rows: ROWS.slice(0, 2) });
    draw(ui.DataTable<Row>, { ...table, rows: ROWS.slice(0, 2), columns: columns.slice(0, 1) });
    expect(texts()).toEqual(['Row 0', 'Row 1']);
  });
});

describe('many parts that are closed', () => {
  const day = { 'aria-label': 'Day', value: '2026-12-22', onChange: () => undefined } as const;
  const inside = (): number => all('[popover] *').length;

  test('hold nothing until they open, and keep it after', async () => {
    const App = () =>
      jsx('div', {
        children: Array.from({ length: 50 }, (_, i) => jsx(ui.DatePicker, day, String(i))),
      });
    draw(App, {});
    expect(inside()).toBe(0);
    const panel = one('[popover]');
    await togglePopover(panel);
    expect(panel.querySelectorAll('[data-day]').length).toBeGreaterThan(27);
    expect(inside()).toBe(panel.querySelectorAll('*').length);
    await togglePopover(panel, false);
    expect(panel.querySelectorAll('[data-day]').length).toBeGreaterThan(27);
  });
  test('are filled before the browser shows them', async () => {
    draw(ui.DatePicker, day);
    await flush(60);
    const panel = one('[popover]');
    const tell = (newState: string): boolean =>
      panel.dispatchEvent(Object.assign(new Event('beforetoggle'), { newState }));
    tell('closed');
    await flush(60);
    expect(inside()).toBe(0);
    tell('open');
    await flush(60);
    expect(inside()).toBeGreaterThan(27);
    // It is not on the screen yet, and cannot take the focus
    expect(panel.contains(document.activeElement)).toBe(false);
  });
  test('the filters of a table and the tree of a field too', async () => {
    const filtered = columns.map(({ id, title, cell }): Column<Row> => ({
      id,
      title,
      cell,
      filter: 'select',
    }));
    draw(ui.DataTable<Row>, { ...table, columns: filtered });
    expect(inside()).toBe(0);
    clear();
    const items = ROWS.map(({ id, title }) => ({ id, title }));
    draw(ui.TreeSelect, { placeholder: 'Folder', items, value: 'r1', onChange: () => undefined });
    expect(all('[role="treeitem"]')).toEqual([]);
    await togglePopover(one('[popover]'));
    // They are drawn in steps, which take longer on a busy machine
    await waitFor(() => all('[role="treeitem"]').length === MANY);
  });
});
