/** A grid with a thousand rows: going through it and typing in it draws only the rows it is about. */
import { afterEach, expect, test } from 'bun:test';

import { flush, setupDom } from '../../../tests/support/dom';
import { countDrawn } from '../../../tests/support/drawn';
import { all, clear, draw, one } from '../../../tests/support/stage';
import type { DataGridProps } from '../src/index';

setupDom();
const { jsx } = await import('../../../tests/support/preact');
const { useState } = await import('#jsx');
const ui = await import('../src/index');

afterEach(async () => {
  await flush(60);
  clear();
});

type Item = { id: string; name: string };
type Props = DataGridProps<Item>;
const MANY = 1000;
const ITEMS = Array.from({ length: MANY }, (_, i): Item => ({ id: `r${i}`, name: `Row ${i}` }));
const COLUMNS: Props['columns'] = [
  { id: 'name', title: 'Name', value: ({ name }) => name, edit: 'text' },
  { id: 'size', title: 'Letters', value: ({ name }) => String(name.length) },
  { id: 'id', title: 'Id', value: ({ id }) => id },
];

function Rows({ told }: { told: string[] }) {
  const [rows, setRows] = useState(ITEMS);
  const onEdit: Props['onEdit'] = (row, _column, name) => {
    told.push(`${row.name} > ${name}`);
    setRows(rows.with(rows.indexOf(row), { ...row, name }));
  };
  return jsx(ui.DataGrid<Item>, { label: 'Rows', columns: COLUMNS, rows, onEdit });
}
const show = async (): Promise<string[]> => {
  const told: string[] = [];
  draw(Rows, { told });
  await flush(60);
  one('tbody [tabindex="0"]').focus();
  return told;
};
const press = (key: string) => () =>
  document.activeElement?.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
  );
const texts = (count: number): (string | undefined)[] =>
  all('tbody th')
    .slice(0, count)
    .map((cell) => cell.textContent);
/** Each row is looked at, and what is in it is not: that is nine times as much. */
const FEW = MANY * 2.5;

test('an arrow draws the row it leaves and the one it comes to', async () => {
  await show();
  expect(await countDrawn(press('ArrowDown'))).toBeLessThan(FEW);
  expect(document.activeElement?.textContent).toBe('Row 1');
  expect(await countDrawn(press('ArrowRight'))).toBeLessThan(FEW);
  expect(all('tbody [tabindex="0"]').map((cell) => cell.textContent)).toEqual(['5']);
});

test('editing draws the row it is in, and each edit knows the ones before', async () => {
  const told = await show();
  expect(await countDrawn(press('A'))).toBeLessThan(FEW);
  const field = one('tbody input') as HTMLInputElement;
  const type = (): void => {
    field.value = 'Ab';
    field.dispatchEvent(new Event('input', { bubbles: true }));
  };
  expect(await countDrawn(type)).toBeLessThan(FEW);
  expect(await countDrawn(press('Enter'))).toBeLessThan(FEW * 2);
  // These rows were drawn before the first edit, and were kept since
  await countDrawn(press('B'));
  await countDrawn(press('Enter'));
  await countDrawn(press('ArrowUp'));
  await countDrawn(press('Delete'));
  expect(told).toEqual(['Row 0 > Ab', 'Row 1 > B', 'B > ']);
  expect(texts(3)).toEqual(['Ab', '', 'Row 2']);
});
