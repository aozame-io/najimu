import { describe, expect, test } from 'bun:test';

import { stepsOf } from '../src/widgets/gridOnPage';
import {
  arrange,
  cellsOf,
  extentOf,
  flowed,
  gapIn,
  gapOf,
  limitsOf,
  nameFor,
  shownIn,
  sizeOf,
  type Spot,
} from '../src/widgets/widgetGrid';
import { grown, limitsAt, placed } from '../src/widgets/widgetSwap';
import type { DashboardWidget } from '../src/widgets/widgetTypes';

const CELL = { width: 60, height: 40 };
const DOTS = { width: 16, height: 16 };
const ONE = { width: 1, height: 1 };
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

test('one right below another changes places with it from above to below', () => {
  const spots = [at('tall', 1, 1, 2, 3), at('low', 1, 4, 2, 1)];
  const moved = at('low', 1, 3, 2, 1);
  expect(seen(placed(spots, moved, { columns: 12, by: 'keys' }))).toBe('low 1,1 | tall 1,2');
});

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
  test('is not put where no dashboard reaches, and nothing breaks', () => {
    const none = { width: 2, height: 2 };
    const far = [1e10, 5e7, Number.MAX_VALUE, Number.POSITIVE_INFINITY, 1001];
    far.forEach((to) => {
      const items = [at('a', 1, 1), { id: 'b', ...none }, { id: 'c', ...none, column: to, row: 1 }];
      expect(extentOf(items)).toBe(2);
      expect(seen(arrange(items, 4))).toBe('a 1,1 | b 3,1 | c 1,3');
    });
    const below = [{ id: 'a', ...none, column: 1, row: 1e10 }, at('b', 1, 1)];
    expect(seen(arrange(below, 4))).toBe('b 1,1 | a 3,1');
    // As far as it goes, it stays where it was put
    expect(seen(arrange([at('a', 999, 10_000)], 4))).toBe('a 999,10000');
  });
  test('is no wider than the dashboard where it has no place, and nothing lies over another', () => {
    expect(arrange([{ id: 'a', width: 30, height: 2 }], 10)[0]?.width).toBe(10);
    expect(seen(arrange([at('a', 1, 1), at('b', 2, 2)], 10))).toBe('a 1,1 | b 2,3');
  });
});

describe('a move', () => {
  const move = (spots: readonly Spot[], to: Spot, by: 'pointer' | 'keys' = 'pointer') =>
    placed(spots, to, { columns: 20, by });
  const FIRST = [at('a', 1, 1, 4), at('b', 5, 1, 8), at('c', 1, 3, 12, 4)];

  test('over another one, the two change places, whatever their sizes', () => {
    expect(seen(move(FIRST, at('a', 7, 1, 4)))).toBe('b 1,1 | a 9,1 | c 1,3');
    expect(seen(move(FIRST, at('b', 1, 1, 8)))).toBe('b 1,1 | a 9,1 | c 1,3');
    // Over several, they stay beside each other
    expect(seen(move(FIRST, at('c', 1, 1, 12, 4)))).toBe('c 1,1 | a 1,5 | b 5,5');
    // Far from each other they take each other's corner
    expect(seen(move([at('a', 1, 1), at('b', 9, 9)], at('a', 9, 9)))).toBe('b 1,1 | a 9,9');
  });
  test('only over the edge of another one, it goes right beside it', () => {
    const spots = [at('a', 1, 1, 4, 4), at('b', 9, 1, 4, 4)];
    expect(seen(move(spots, at('a', 6, 1, 4, 4)))).toBe('a 5,1 | b 9,1');
    expect(seen(move(spots, at('a', 9, 4, 4, 4)))).toBe('b 9,1 | a 9,5');
  });
  test('never ends where it began', () => {
    // It touches the other one: beside that is where it came from
    expect(seen(move(FIRST, at('a', 2, 1, 4)))).toBe('b 1,1 | a 9,1 | c 1,3');
    expect(seen(move(FIRST, at('a', 2, 1, 4), 'keys'))).toBe('b 1,1 | a 9,1 | c 1,3');
  });
  test('a new one has no place to give: what is in the way goes down', () => {
    expect(seen(move(FIRST, at('new', 1, 1, 4)))).toBe('new 1,1 | b 5,1 | a 1,3 | c 1,5');
  });
  test('leaves rows empty that the user left empty', () => {
    expect(seen(move([at('a', 1, 1)], at('a', 1, 8)))).toBe('a 1,8');
  });
  test('never lets two lie over each other, nor one leave the dashboard', () => {
    const spots = Array.from({ length: 12 }, (_, i) =>
      at(String(i), 1 + ((i * 5) % 11), 1 + ((i * 3) % 7), 1 + (i % 4), 1 + ((i * 2) % 3)),
    );
    const first = arrange(spots, 16);
    first.forEach((one) => {
      [1, 4, 9].forEach((to) => {
        (['pointer', 'keys'] as const).forEach((by) => {
          const next = placed(first, { ...one, column: to, row: to }, { columns: 16, by });
          expect(next).toHaveLength(12);
          next.forEach((a, i) => {
            expect(a.column >= 1 && a.column + a.width <= 17 && a.row >= 1).toBe(true);
            expect(next.slice(i + 1).some((b) => isOver(a, b))).toBe(false);
          });
        });
      });
    });
  });
});

describe('another size', () => {
  const FIRST = [at('a', 1, 1), at('b', 3, 1), at('c', 3, 3)];
  test('sends down what is in the way, and that what is below it', () => {
    expect(seen(grown(FIRST, at('a', 1, 1, 4)))).toBe('a 1,1 | b 3,3 | c 3,5');
  });
  test('ends at the edge of the dashboard, and at the one above', () => {
    const limits = { min: ONE, max: { width: 200, height: 200 } };
    const most = (x: number, y: number) =>
      limitsAt(limits, at('c', 3, 5), { x, y }, { spots: FIRST, columns: 12 }).max;
    expect(most(1, 1)).toEqual({ width: 10, height: 200 });
    // Up to column 1, and up to row 5, below the one in rows 3 and 4
    expect(most(-1, -1)).toEqual({ width: 4, height: 2 });
    expect(
      limitsAt(limits, at('d', 8, 5), { x: 0, y: -1 }, { spots: FIRST, columns: 12 }).max.height,
    ).toBe(6);
  });
});

describe('how many columns there are', () => {
  test('leaves less room between them than they take, however many there are', () => {
    expect(gapIn(1000, 60, 16)).toBe(8);
    [46, 63, 200].forEach((columns) => {
      const gap = gapIn(360, columns, 16);
      expect(gap).toBeGreaterThan(0);
      expect(gap * (columns - 1)).toBeLessThan(360);
    });
  });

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
  test('between two there is always some room: with small cells, half of one', () => {
    expect([8, 16, 32, 60].map(gapOf)).toEqual([4, 8, 16, 16]);
    expect(shownIn(312, 0, DOTS, true).columns).toBe(20);
    expect(shownIn(311, 0, DOTS, true).columns).toBe(19);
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
    expect(sizeOf(widget(), {}, DOTS)).toEqual({ width: 15, height: 10 });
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
  test('a short way is one step and not none: it was meant', () => {
    expect([0.1, 0.3, 0.9, 1.4, 1.6].map(stepsOf)).toEqual([0, 1, 1, 1, 2]);
    expect([-0.1, -0.3, -2.4].map(stepsOf)).toEqual([0, -1, -2]);
  });
});

test('each one more of a widget has a name of its own', () => {
  expect(nameFor('orders', [])).toBe('orders');
  expect(nameFor('orders', [{ id: 'orders' }, { id: 'orders-2' }, { id: 'x' }])).toBe('orders-3');
});
