import { MENU, type ItemId } from './menu';

export type Size = 's' | 'm' | 'l';
export type Line = { id: string; item: ItemId; size: Size; oat: boolean; count: number };

const SIZE_PRICE: Record<Size, number> = { s: -60, m: 0, l: 80 };
const OAT_PRICE = 60;

export const itemOf = (id: ItemId) => MENU.find((item) => item.id === id);

/** Food has one size, and no milk. */
export function priceOf({ item: id, size, oat, count }: Omit<Line, 'id'>): number {
  const item = itemOf(id);
  if (item === undefined) return 0;
  const extra = item.kind === 'food' ? 0 : SIZE_PRICE[size] + (oat ? OAT_PRICE : 0);
  return (item.price + extra) * count;
}

/** The same thing chosen again is one line with a larger number. */
export function withLine(lines: readonly Line[], added: Omit<Line, 'id'>): Line[] {
  const id = [added.item, added.size, added.oat ? 'oat' : 'milk'].join('-');
  return lines.some((line) => line.id === id)
    ? lines.map((line) => (line.id === id ? { ...line, count: line.count + added.count } : line))
    : [...lines, { ...added, id }];
}

export const countOf = (lines: readonly Line[]): number =>
  lines.reduce((sum, { count }) => sum + count, 0);
export const totalOf = (lines: readonly Line[]): number =>
  lines.reduce((sum, line) => sum + priceOf(line), 0);
