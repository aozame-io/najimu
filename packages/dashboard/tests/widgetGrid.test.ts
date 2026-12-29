import { describe, expect, test } from 'bun:test';

import { held } from '../src/useSizing';
import {
  arrange,
  cellsOf,
  extentOf,
  flowed,
  limitsOf,
  nameFor,
  placed,
  shownIn,
  sizeOf,
  type Spot,
} from '../src/widgetGrid';
import type { DashboardWidget } from '../src/widgetTypes';

const CELL = { width: 60, height: 40 };
const DOTS = { width: 16, height: 16 };
const at = (id: string, column: number, row: number, width = 2, height = 2): Spot => ({
  id,
  column,
  row,
  width,
  height,
});
const seen = (spots: readonly Spot[]): string =>
  spots.map(({ id, column, row }) => `${id} ${String(column)},${String(row)}`).join(' | ');
const isOver = (a: Spot, b: Spot): boolean =>
  a.column < b.column + b.width &&
  b.column < a.column + a.width &&
  a.row < b.row + b.height &&
  b.row < a.row + a.height;

describe('what was saved', () => {
  test('stays where it is, with its gaps, in the order in which it is read', () => {
    expect(seen(arrange([at('b', 9, 4), at('a', 1, 4), at('c', 5, 9)], 12))).toBe(
      'a 1,4 | b 9,4 | c 5,9',
    );
  });
  test('gets a place where it has none, or none that can be', () => {
    const none = { width: 2, height: 2 };
    const items = [
      at('a', 1, 1),
      { id: 'b', ...none },
      { id: 'c', ...none, column: Number.NaN, row: 1 },
      { id: 'd', ...none, column: 0, row: 3 },
    ];
    expect(seen(arrange(items, 4))).toBe('a 1,1 | b 3,1 | c 1,3 | d 3,3');
  });
  test('is no wider than the dashboard where it has no place, and nothing lies over another', () => {
    expect(arrange([{ id: 'a', width: 30, height: 2 }], 10)[0]?.width).toBe(10);
    expect(seen(arrange([at('a', 1, 1), at('b', 2, 2)], 10))).toBe('a 1,1 | b 2,3');
  });
});

describe('a move', () => {
  const FIRST = [at('a', 1, 1), at('b', 3, 1), at('c', 3, 3)];
  test('sends down what is in the way, and that what is below it', () => {
    expect(seen(placed(FIRST, at('a', 4, 1)))).toBe('a 4,1 | b 3,3 | c 3,5');
  });
  test('takes the place of one that is as large', () => {
    expect(seen(placed(FIRST, at('a', 3, 1)))).toBe('b 1,1 | a 3,1 | c 3,3');
  });
  test('leaves rows empty that the user left empty', () => {
    expect(seen(placed([at('a', 1, 1)], at('a', 1, 8)))).toBe('a 1,8');
  });
  test('never lets two lie over each other', () => {
    const spots = Array.from({ length: 12 }, (_, i) =>
      at(String(i), 1 + ((i * 5) % 11), 1 + ((i * 3) % 7), 1 + (i % 4), 1 + ((i * 2) % 3)),
    );
    const first = arrange(spots, 16);
    first.forEach((one) => {
      [1, 4, 9].forEach((to) => {
        const next = placed(first, { ...one, column: to, row: to });
        expect(next).toHaveLength(12);
        expect(next.find(({ id }) => id === one.id)).toMatchObject({ column: to, row: to });
        next.forEach((a, i) => {
          expect(next.slice(i + 1).some((b) => isOver(a, b))).toBe(false);
        });
      });
    });
  });
});

describe('how many columns there are', () => {
  const show = (width: number | undefined, extent: number, isEditing = false) => {
    const { columns, how } = shownIn(width, extent, CELL, isEditing);
    return `${String(columns)} ${how}`;
  };
  test('comes from the width: the wider, the more', () => {
    expect([600, 1200, 2400].map((width) => show(width, 4))).toEqual([
      '10 whole',
      '20 whole',
      '40 whole',
    ]);
  });
  test('stays as arranged while the cells are wide enough, and gives way after that', () => {
    expect(show(1100, 20)).toBe('20 whole');
    expect(show(1000, 20)).toBe('16 flowing');
    expect(show(390, 20)).toBe('6 stacked');
    // Also what would fit is as wide as the page on a phone
    expect(show(390, 4)).toBe('6 stacked');
  });
  test('is never less than was arranged while it is edited: that would be saved', () => {
    expect([1000, 700, 390].map((width) => show(width, 20, true))).toEqual([
      '20 whole',
      '20 whole',
      '20 whole',
    ]);
  });
  test('with small cells, the last dot is at the end of the dashboard', () => {
    // 0, 16, … 320: 21 lines
    expect(shownIn(320, 0, DOTS, true).columns).toBe(21);
    expect(shownIn(335, 0, DOTS, true).columns).toBe(21);
  });
  test('is a guess before the page is there', () => {
    expect([show(undefined, 0), show(undefined, 72)]).toEqual(['60 whole', '72 whole']);
  });
  test('they follow each other where there is no room, and nothing of it is changed', () => {
    const spots = [at('a', 1, 1, 6), at('b', 9, 1, 6), at('c', 1, 3, 20)];
    expect(seen(flowed(spots, { columns: 13, how: 'flowing' }))).toBe('a 1,1 | b 7,1 | c 1,3');
    const narrow = flowed(spots, { columns: 6, how: 'stacked' });
    expect(seen(narrow)).toBe('a 1,1 | b 1,3 | c 1,5');
    expect(narrow.map(({ width }) => width)).toEqual([6, 6, 6]);
    expect(flowed(spots, { columns: 20, how: 'whole' })).toEqual(spots);
    expect(extentOf(spots)).toBe(20);
  });
});

describe('the size of a widget', () => {
  const widget = (more: Partial<DashboardWidget> = {}): DashboardWidget => ({
    title: 'Orders',
    draw: () => null,
    ...more,
  });
  test('has room for its title where the app does not say it', () => {
    expect(limitsOf(widget(), DOTS).min).toEqual({ width: 4, height: 3 });
    expect(sizeOf(widget(), {}, DOTS)).toEqual({ width: 16, height: 10 });
    // As large in px, with other cells
    expect(sizeOf(widget(), {}, { width: 250, height: 160 })).toEqual({ width: 1, height: 1 });
  });
  test('is within what the app allows, whatever was saved', () => {
    const one = widget({ minSize: { width: 4 }, maxSize: { width: 8, height: 3 } });
    expect(sizeOf(one, { width: 99, height: 99 }, CELL)).toEqual({ width: 8, height: 3 });
    expect(sizeOf(one, { width: 1, height: Number.NaN }, DOTS)).toEqual({ width: 4, height: 3 });
    // A most that is less than what fits its title
    expect(limitsOf(widget({ maxSize: { width: 1 } }), CELL).min.width).toBe(1);
    expect(limitsOf(widget({ minSize: { width: 6 }, maxSize: { width: 2 } }), CELL).max.width).toBe(
      6,
    );
  });
  test('the cells can be told, and are never nothing', () => {
    expect(cellsOf(undefined)).toEqual(DOTS);
    expect(cellsOf({ width: 100, height: 0 })).toEqual({ width: 100, height: 8 });
    expect(cellsOf({ width: Number.NaN })).toEqual({ width: 8, height: 16 });
  });
  test('gives way a little beyond its ends', () => {
    expect(held(150, 100, 200)).toBe(150);
    expect(held(260, 100, 200)).toBeGreaterThan(200);
    expect(held(9999, 100, 200)).toBeLessThan(220);
    expect(held(-9999, 100, 200)).toBeGreaterThan(80);
  });
});

test('each one more of a widget has a name of its own', () => {
  expect(nameFor('orders', [])).toBe('orders');
  expect(nameFor('orders', [{ id: 'orders' }, { id: 'orders-2' }, { id: 'x' }])).toBe('orders-3');
});
