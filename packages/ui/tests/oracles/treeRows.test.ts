/**
 * A tree that draws its rows in rounds ends up with all of them, in order, and never takes one back.
 *
 *   round 1:  a, b, …100 rows, gap of 4,900      → the rows and the gaps are 5,000 together
 *   round n:  the same rows as the same objects, and more of them
 *   the end:  every row that shows, from top to bottom
 *
 * An open folder whose content did not come has one more row at its end, which says so.
 *
 * With more than 2,000 rows, or as many as the app says, only those near what is in sight are drawn, and those far from it go again:
 *
 *   in sight 9,000 to 9,020:  gap of 8,950, 120 rows, gap of 930
 *
 * The rows that show are worked out here from the tree as it was made, not with the code under test.
 */
import { describe, expect } from 'bun:test';

import { array, boolean, integer, record, uniqueArray } from 'fast-check';

import { oracle } from '../../../../tests/support/oracle';
import { range } from '../../../../tests/support/range';
import type { TreeItem } from '../../src/jsx/tree/treeNav';
import { createTreeRows, isGap, type Part, type Seen } from '../../src/jsx/tree/treeRows';

type View = { row: string } | { in: string; parts: Part<View>[] };

const flat = (parts: Part<View>[]): (string | number)[] =>
  parts.flatMap((part) => {
    if (isGap(part)) return [part.gap];
    return 'row' in part ? [part.row] : flat(part.parts);
  });
const rowsOf = (parts: Part<View>[]): string[] =>
  flat(parts).filter((part) => typeof part === 'string');
const total = (parts: Part<View>[]): number =>
  flat(parts).reduce<number>((sum, part) => sum + (typeof part === 'number' ? part : 1), 0);

/** `folders` items with `files` each. What is in the `failed` ones did not all come. */
const treeOf = (folders: number, files: number, failed: number[]): TreeItem[] =>
  Array.from({ length: folders }, (_, f) => ({
    id: `f${String(f)}`,
    title: `folder ${String(f)}`,
    error: failed.includes(f) ? 'No answer.' : undefined,
    children: Array.from({ length: files }, (__, i) => ({
      id: `f${String(f)}/${String(i)}`,
      title: `file ${String(i)}`,
    })),
  }));

describe('the rows of a tree', () => {
  oracle({
    law: 'For any tree, every round adds rows, keeps those there are, and the last has all that show, in order',
    authority:
      'packages/ui/src/jsx/tree/tree.tsx, "those in sight come first, and the others right after"',
    inputs: record({
      folders: integer({ min: 0, max: 60 }),
      files: integer({ min: 0, max: 30 }),
      open: uniqueArray(integer({ min: 0, max: 59 }), { maxLength: 60 }),
      failed: uniqueArray(integer({ min: 0, max: 59 }), { maxLength: 10 }),
      at: integer({ min: 0, max: 59 }),
    }),
    edges: [
      { folders: 0, files: 0, open: [], failed: [], at: 0 },
      { folders: 2, files: 0, open: [0], failed: [0, 1], at: 0 },
      { folders: 1, files: 0, open: [0], failed: [], at: 0 },
      {
        folders: 60,
        files: 30,
        open: Array.from({ length: 60 }, (_, i) => i),
        failed: [0, 59],
        at: 59,
      },
      { folders: 60, files: 30, open: [59], failed: [59], at: 0 },
    ],
    check: async ({ folders, files, open, failed, at }) => {
      const expected: string[] = [];
      range(0, folders).forEach((f) => {
        expected.push(`f${String(f)}`);
        if (open.includes(f))
          expected.push(...range(0, files).map((i) => `f${String(f)}/${String(i)}`));
        if (open.includes(f) && failed.includes(f)) expected.push(`failed:f${String(f)}`);
      });
      const rows = createTreeRows<TreeItem, View>();
      const shown = rows.shown(
        treeOf(folders, files, failed),
        open.map((f) => `f${String(f)}`),
        ({ error }) => error !== undefined,
      );
      const current = `f${String(at)}`;
      const draw = () =>
        rows.draw(shown, {
          selected: undefined,
          seen: [],
          all: false,
          at: current,
          by: undefined,
          row: ({ id }) => ({ row: id }),
          group: (id, parts) => ({ in: id, parts }),
          section: ({ id }, parts) => ({ in: id, parts }),
        });
      let before: string[] = [];
      let round = draw();
      // oxlint-disable-next-line no-restricted-syntax -- draws again until the tree is whole, however many rounds it takes
      for (; round.next !== 'none'; round = draw()) {
        const now = rowsOf(round.parts);
        expect(total(round.parts)).toBe(expected.length);
        expect(now.length).toBeGreaterThan(before.length);
        expect(new Set(now).isSupersetOf(new Set(before))).toBe(true);
        if (expected.includes(current)) expect(now).toContain(current);
        before = now;
      }
      expect(flat(round.parts)).toEqual(expected);
      // Nothing changed: the same objects, which a framework leaves alone
      expect(draw().parts.every((part, i) => part === round.parts[i])).toBe(true);
      await Promise.resolve();
    },
  });

  oracle({
    law: 'Of many rows, those in sight, chosen, around the chosen one and held are drawn, few others, and no place is lost',
    authority:
      'packages/ui/src/jsx/tree/tree.tsx, "only those near what is in sight are on the page"',
    inputs: record({
      files: integer({ min: 700, max: 1200 }),
      sights: array(integer({ min: 0, max: 2000 }), { minLength: 1, maxLength: 3 }),
      at: integer({ min: 0, max: 2 }),
      held: integer({ min: 0, max: 2 }),
      isAnew: boolean(),
    }),
    edges: [
      { files: 700, sights: [0], at: 0, held: 2, isAnew: false },
      { files: 1200, sights: [0, 2000, 1000, 0], at: 2, held: 0, isAnew: true },
    ],
    check: async ({ files, sights, at, held, isAnew }) => {
      const folders = 3;
      const rows = createTreeRows<TreeItem, View>();
      const items = treeOf(folders, files, []);
      const open = ['f0', 'f1', 'f2'];
      const shown = rows.shown(items, open);
      const filesIn = (f: number): string[] =>
        range(0, files).map((i) => `f${String(f)}/${String(i)}`);
      const places = range(0, folders).flatMap((f) => {
        const own = filesIn(f);
        own.unshift(`f${String(f)}`);
        return own;
      });
      const [current, kept] = [`f${String(at)}/${String(files - 1)}`, `f${String(held)}/300`];
      rows.hold('focus', kept);
      let seen: Seen[] = [];
      const drawAt = (from: number, all = false) => {
        // The last two, as the tree keeps them
        seen = [{ list: shown.list, range: [from, from + 20] }, ...seen.slice(0, 1)];
        // An app may make its items anew each time it draws
        return rows.draw(isAnew ? rows.shown([...items], open) : shown, {
          selected: undefined,
          seen,
          all,
          at: current,
          by: undefined,
          row: ({ id }) => ({ row: id }),
          group: (id, parts) => ({ in: id, parts }),
          section: ({ id }, parts) => ({ in: id, parts }),
        });
      };
      sights.forEach((from) => {
        const before = new Set(rowsOf(drawAt(places.indexOf(kept)).parts));
        expect(before.has(kept)).toBe(true);
        const { parts, next } = drawAt(from);
        const now = new Set(rowsOf(parts));
        expect(next).toBe('sight');
        expect(total(parts)).toBe(places.length);
        expect([...places.slice(from, from + 20), current, `f${String(at)}`, kept]).toSatisfy(
          (needed: string[]) => needed.every((id) => now.has(id)),
        );
        // What was in sight with 6 rows on both sides, and the time before where it is close by, the
        // chosen one, the held one, and the folders
        expect(now.size).toBeLessThanOrEqual(20 + 2 * 6 + 20 + 1 + 1 + folders);
        // Each gap says which row it starts with
        let place = 0;
        const walk = (inside: Part<View>[]): void =>
          inside.forEach((part) => {
            if (isGap(part)) {
              expect(part.from).toBe(place);
              place += part.gap;
            } else if ('row' in part) {
              expect(part.row).toBe(places[place] ?? '');
              place += 1;
            } else walk(part.parts);
          });
        walk(parts);
      });
      // Where all are needed, they come in rounds as in a small tree
      let round = drawAt(0, true);
      // oxlint-disable-next-line no-restricted-syntax -- draws again until the tree is whole
      for (; round.next !== 'none'; round = drawAt(0, true)) expect(round.next).toBe('round');
      expect(rowsOf(round.parts)).toEqual(places);
      await Promise.resolve();
    },
  });
});
