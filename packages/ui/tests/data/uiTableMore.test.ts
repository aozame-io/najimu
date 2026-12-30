/** The last row of a data table, what opens below a row, and the columns that can be hidden. */
import { afterEach, describe, expect, mock, test } from 'bun:test';

import { flush, setupDom } from '../../../../tests/support/dom';
import { togglePopover } from '../../../../tests/support/popovers';
import { all, clear, draw, named, one } from '../../../../tests/support/stage';
import type { Column } from '../../src/jsx/index';

setupDom();
const ui = await import('../../src/jsx/index');
afterEach(clear);

type Row = { id: string; name: string; size: number; kind: string };
const rows: Row[] = [
  { id: 'a', name: 'Report', size: 30, kind: 'doc' },
  { id: 'b', name: 'Photo', size: 4, kind: 'pic' },
  { id: 'c', name: 'Plan', size: 100, kind: 'doc' },
];
const name: Column<Row> = { id: 'name', title: 'Name', cell: (row) => row.name };
const size: Column<Row> = {
  id: 'size',
  title: 'Size',
  value: (row) => row.size,
  cell: (row) => String(row.size),
  total: (shown) => String(shown.reduce((sum, row) => sum + row.size, 0)),
};
const kind: Column<Row> = {
  id: 'kind',
  title: 'Kind',
  hideable: true,
  value: (row) => row.kind,
  cell: (row) => row.kind,
};
const table = { label: 'Files', columns: [name, size, kind], rows };
const texts = (selector: string): string[] => all(selector).map((el) => el.textContent);
const click = async (el: HTMLElement): Promise<void> => {
  el.click();
  await flush(60);
};

describe('the last row', () => {
  test('has what the columns say of the rows that are shown', () => {
    draw(ui.DataTable<Row>, table);
    expect(texts('tfoot th, tfoot td')).toEqual(['Total', '134', '']);
    draw(ui.DataTable<Row>, { ...table, filters: { kind: { values: ['doc'] } } });
    expect(texts('tfoot td')[0]).toBe('130');
  });
  test('begins under the first column, after the checkbox and the button of a row', () => {
    draw(ui.DataTable<Row>, { ...table, onSelect: mock(), details: () => 'More' });
    expect(one('tfoot td').getAttribute('colspan')).toBe('2');
    expect(one('tfoot tr').children).toHaveLength(4);
  });
  test('can have other words, and is not there without a total or without rows', () => {
    draw(ui.DataTable<Row>, {
      ...table,
      columns: [{ ...name, total: (shown) => `${String(shown.length)} files` }],
    });
    expect(texts('tfoot th')).toEqual(['3 files']);
    draw(ui.DataTable<Row>, { ...table, columns: [name] });
    expect(all('tfoot')).toHaveLength(0);
    draw(ui.DataTable<Row>, { ...table, rows: [] });
    expect(all('tfoot')).toHaveLength(0);
  });
});

describe('the details of a row', () => {
  const details = mock((row: Row) => (row.id === 'b' ? null : `More about ${row.name}`));
  const opener = (id: string): HTMLElement => named(`Details ${id}`);

  test('open below it, and are asked for only then', async () => {
    details.mockClear();
    const onExpand = mock();
    draw(ui.DataTable<Row>, { ...table, details, onExpand });
    expect(details).not.toHaveBeenCalled();
    expect(opener('a').getAttribute('aria-expanded')).toBe('false');
    const button = opener('a');
    await click(button);
    // The same one, which keeps the focus
    expect(opener('a')).toBe(button);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(texts('tbody tr')[1]).toBe('More about Report');
    expect(all('tbody tr:nth-child(2) td').map((el) => el.getAttribute('colspan'))).toEqual([
      '1',
      '3',
    ]);
    await click(opener('c'));
    expect(onExpand.mock.calls).toEqual([
      [['a'], 'a'],
      [['a', 'c'], 'c'],
    ]);
    await click(opener('a'));
    expect(onExpand.mock.lastCall).toEqual([['c'], 'a']);
    expect(all('tbody tr')).toHaveLength(4);
  });
  test('take no row where there are none', () => {
    draw(ui.DataTable<Row>, { ...table, details, defaultExpanded: ['b'] });
    expect(opener('b').getAttribute('aria-expanded')).toBe('true');
    expect(all('tbody tr')).toHaveLength(3);
  });
  test('stay as the app says, and the button has its words', async () => {
    const onExpand = mock();
    const detailsLabel = (row: Row): string => `About ${row.name}`;
    draw(ui.DataTable<Row>, { ...table, details, expanded: ['c'], onExpand, detailsLabel });
    await click(named('About Plan'));
    expect(onExpand.mock.calls).toEqual([[[], 'c']]);
    expect(named('About Plan').getAttribute('aria-expanded')).toBe('true');
  });
  test('draw again when what they say changes', () => {
    const props = { ...table, expanded: ['a'] };
    draw(ui.DataTable<Row>, { ...props, details: () => 'Loading' });
    draw(ui.DataTable<Row>, { ...props, details: () => 'Here it is' });
    expect(texts('tbody tr')[1]).toBe('Here it is');
  });
});

describe('a column that can be hidden', () => {
  const open = async (): Promise<void> => {
    await togglePopover(one('[role="dialog"]'));
    await flush(60);
  };
  test('goes and comes back with its box', async () => {
    const onHide = mock();
    draw(ui.DataTable<Row>, { ...table, onHide });
    await open();
    expect(texts('[role="dialog"] label')).toEqual(['Kind']);
    await click(one('[role="dialog"] input'));
    expect(texts('thead th')).toEqual(['Name', 'Size']);
    expect(texts('tbody tr')[0]).toBe('Report30');
    await click(one('[role="dialog"] input'));
    expect(texts('thead th')).toEqual(['Name', 'Size', 'Kind']);
    expect(onHide.mock.calls).toEqual([[['kind']], [[]]]);
  });
  test('still filters while it is hidden, and that can be taken away', async () => {
    draw(ui.DataTable<Row>, {
      ...table,
      defaultHidden: ['kind'],
      defaultFilters: { kind: { values: ['pic'] } },
    });
    expect(texts('tbody th')).toEqual(['Photo']);
    const button = all('button').find((el) => el.textContent === 'Clear filters');
    await click(button as HTMLElement);
    expect(texts('tbody th')).toHaveLength(3);
  });
  test('is one that says so: not the first, nor another that the app names', () => {
    const columns = [{ ...name, hideable: true }, size, kind];
    draw(ui.DataTable<Row>, { ...table, columns, hidden: ['name', 'size', 'kind'] });
    expect(texts('thead th')).toEqual(['Name', 'Size']);
    draw(ui.DataTable<Row>, { ...table, columns: [name, size] });
    expect(all('[aria-label="Columns"]')).toHaveLength(0);
  });
});
