/**
 * Which rows of a long table are on the page.
 *
 *   in sight 4,400 to 4,410 of 10,000:  room for 4,390, 30 rows, room for 5,580
 *   and the focus is in row 7:          room for 5, 5 rows, room for 4,380, 30 rows, room for 5,580
 *
 * What is in sight is worked out here from the places of all rows, one after the other.
 */
import { expect } from 'bun:test';

import { array, integer, record } from 'fast-check';

import { oracle } from '../../../../tests/support/oracle';
import { range } from '../../../../tests/support/range';
import { covers, partsOf, rowsAt, withRoom } from '../../src/jsx/table/rowWindow';

oracle({
  law: 'for every scroll, each row of which something is in sight is drawn, and all rows have a place once',
  authority:
    'packages/ui/src/jsx/table/dataTableProps.ts, "only those near what is in sight are on the page"',
  inputs: record({
    heights: array(integer({ min: 1, max: 200 }), { minLength: 1, maxLength: 80 }),
    top: integer({ min: -3000, max: 12_000 }),
    height: integer({ min: 1, max: 1500 }),
    held: array(integer({ min: -1, max: 79 }), { maxLength: 2 }),
  }),
  edges: [
    { heights: [44], top: 0, height: 600, held: [] },
    { heights: [44, 44], top: 44, height: 44, held: [0] },
    // The table is far below and far above what is in sight
    { heights: range(0, 80).map(() => 44), top: -3000, height: 600, held: [-1] },
    { heights: range(0, 80).map(() => 44), top: 12_000, height: 600, held: [0, 79] },
  ],
  check: async ({ heights, top, height, held }) => {
    const count = heights.length;
    const needed = rowsAt(count, (at) => heights[at] ?? 0, top, top + height);
    const drawn = withRoom(needed);
    const parts = partsOf(count, drawn, held);
    const there = parts.flatMap(([from, to]) => range(from, to));
    let y = 0;
    const inSight = heights.flatMap((own, at) => {
      const start = y;
      y += own;
      return start < top + height && y > top ? [at] : [];
    });
    expect(new Set(there).isSupersetOf(new Set(inSight))).toBe(true);
    expect(new Set(there).isSupersetOf(new Set(held.filter((at) => at >= 0 && at < count)))).toBe(
      true,
    );
    expect(there.length).toBeGreaterThan(0);
    // In order, none twice, and none that is not a row
    expect(there).toEqual([...new Set(there)].toSorted((a, b) => a - b));
    expect(there.every((at) => at >= 0 && at < count)).toBe(true);
    // Few others: as many again on both sides, and two beside a held one
    expect(there.length).toBeLessThanOrEqual(3 * Math.max(1, inSight.length) + 5 * held.length);
    expect(covers(drawn, needed)).toBe(true);
    await Promise.resolve();
  },
});
