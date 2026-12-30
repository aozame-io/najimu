/** Which rows of a tree are drawn now, and which are left as they are. There can be thousands. */
import { shownItems, type Shown, type TreeItem } from './treeNav';

/** New rows drawn at first: more than fit on a screen, and few enough for one frame. */
const AT_FIRST = 100;
/** New rows drawn in each round after it, a few frames long. */
const AFTER = 300;
/** Rows drawn on either side of the one the Tab key comes to, and of those in sight. */
const AROUND = 50;
/** With more rows than this, only those near what is in sight are drawn. */
const MANY = 2000;
/** Those that are further from it than this go away again. */
const FAR = 500;

type ShownRows<T extends TreeItem> = {
  list: Shown<T>[];
  open: ReadonlySet<string>;
  places: ReadonlyMap<string, number>;
};

/** Rows that are left out for now: how many, and the place of the first in the list. */
export type Gap = { gap: number; from: number };
/** Something drawn, or what is left out there. */
export type Part<V> = V | Gap;
export const isGap = (part: unknown): part is Gap =>
  typeof part === 'object' && part !== null && 'gap' in part;

/** The places of some rows in the list: from the first to the one after the last. */
export type Range = readonly [from: number, to: number];
/** What was in sight, or close to it, while the list was this one. */
export type Seen = { list: unknown; ranges: readonly Range[] };

type Next = 'none' | 'round' | 'sight';

export type RowState = { open: boolean; selected: boolean; current: boolean };

type Draw<T extends TreeItem, V> = {
  selected: string | undefined;
  /** The row the Tab key comes to. */
  at: string | undefined;
  seen: Seen;
  /** All rows are needed, however many there are. */
  all: boolean;
  row: (row: Shown<T>, state: RowState) => V;
  /** Draws what is in an open item. */
  group: (id: string, parts: Part<V>[]) => V;
  /** Draws the line in an open item whose content is on its way. Undefined: there is none. */
  line?: ((row: Shown<T>) => V | undefined) | undefined;
  /** While this is the same, a row with the same state is too. */
  by: unknown;
};

type KeptRow<V> = RowState & { from: Shown; by: unknown; view: V };
type KeptLine<V> = { from: Shown; by: unknown; view: V | undefined };
type KeptGroup<V> = { parts: Part<V>[]; view: V };

export type TreeRows<T extends TreeItem, V> = {
  /** The items that show. The same list until the tree or what is open changes. */
  shown: (
    items: readonly T[],
    expanded: readonly string[],
    hasFailed?: (item: T) => boolean,
  ) => ShownRows<T>;
  /** The row with the focus or under the pointer stays, however far away it is: something goes on there. */
  hold: (by: 'focus' | 'press', id: string | undefined) => void;
  /**
   * The parts of the top level. A row that is on the page stays there, and what did not change is
   * the same object as before, which every framework then leaves alone. `next` is what is still to come:
   * nothing, more in the next round, or what comes in sight.
   */
  draw: (rows: ShownRows<T>, by: Draw<T, V>) => { parts: Part<V>[]; next: Next };
};

const isSameRow = (a: Shown, b: Shown): boolean =>
  a.item === b.item && a.level === b.level && a.place === b.place && a.count === b.count;

/** Adds a part. Rows that are left out one after the other are one gap. */
function add<V>(parts: Part<V>[], part: Part<V>): void {
  const last = parts.at(-1);
  if (isGap(part) && isGap(last))
    parts[parts.length - 1] = { gap: last.gap + part.gap, from: last.from };
  else parts.push(part);
}

const isSamePart = (a: unknown, b: unknown): boolean =>
  a === b || (isGap(a) && isGap(b) && a.gap === b.gap && a.from === b.from);

/** Whether a row is in one of the ranges, or at most `room` rows away from it. */
const isNear = (i: number, ranges: readonly Range[], room: number): boolean =>
  ranges.some(([from, to]) => i >= from - room && i < to + room);

export function createTreeRows<T extends TreeItem, V>(): TreeRows<T, V> {
  let last:
    | { items: readonly T[]; expanded: readonly string[]; hasFailed: unknown; rows: ShownRows<T> }
    | undefined;
  let isWhole = true;
  const held: { focus?: string | undefined; press?: string | undefined } = {};
  let keptRows = new Map<string, KeptRow<V>>();
  let keptLines = new Map<string, KeptLine<V>>();
  let keptGroups = new Map<string, KeptGroup<V>>();
  return {
    shown: (items, expanded, hasFailed) => {
      if (last?.items !== items || last.expanded !== expanded || last.hasFailed !== hasFailed) {
        const open = new Set(expanded);
        const list = shownItems(items, open, hasFailed);
        last = {
          items,
          expanded,
          hasFailed,
          rows: { list, open, places: new Map(list.map(({ id }, i) => [id, i])) },
        };
      }
      return last.rows;
    },
    hold: (by, id) => {
      held[by] = id;
    },
    draw: ({ list, open, places }, { selected, at, seen, all, row, group, line, by }) => {
      const rows = new Map<string, KeptRow<V>>();
      const lines = new Map<string, KeptLine<V>>();
      const groups = new Map<string, KeptGroup<V>>();
      const middle = at === undefined ? 0 : (places.get(at) ?? 0);
      const isMany = !all && list.length > MANY;
      // Of another list the places say nothing: then what is there stays
      const near: Range[] = [[middle, middle + 1], ...(seen.list === list ? seen.ranges : [])];
      const isSeen = near.length > 1;
      /** What the row for the Tab key is in: who looks for the chosen one finds the way to it. */
      const around = new Set<string>();
      // oxlint-disable-next-line no-restricted-syntax -- walks outward from parent to parent
      for (let up = list[middle]?.parent; up !== undefined; up = list[places.get(up) ?? -1]?.parent)
        around.add(up);
      const isKept = (id: string, i: number): boolean =>
        !isMany ||
        !isSeen ||
        held.focus === id ||
        held.press === id ||
        around.has(id) ||
        isNear(i, near, FAR);
      let left = isWhole ? AT_FIRST : AFTER;
      if (isMany && !isWhole) left = 0;
      const drawRow = (from: Shown<T>, i: number): Part<V> => {
        const { id } = from;
        const before = keptRows.get(id);
        if (before !== undefined && !isKept(id, i)) return { gap: 1, from: i };
        if (before === undefined) {
          if (left === 0 && !isNear(i, near, AROUND) && !around.has(id)) return { gap: 1, from: i };
          left = Math.max(0, left - 1);
        }
        const state = { open: open.has(id), selected: id === selected, current: id === at };
        const isSame =
          before !== undefined &&
          before.by === by &&
          before.open === state.open &&
          before.selected === state.selected &&
          before.current === state.current &&
          isSameRow(before.from, from);
        const kept = isSame ? before : { ...state, from, by, view: row(from, state) };
        rows.set(id, kept);
        return kept.view;
      };
      const drawGroup = (id: string, parts: Part<V>[]): Part<V> => {
        // Nothing of it is drawn yet: it joins the gap around it
        if (parts.length === 1 && isGap(parts[0])) return parts[0];
        const before = keptGroups.get(id);
        const isSame =
          before !== undefined &&
          before.parts.length === parts.length &&
          parts.every((part, i) => isSamePart(part, before.parts[i]));
        const kept = isSame ? before : { parts, view: group(id, parts) };
        groups.set(id, kept);
        return kept.view;
      };
      const drawLine = (from: Shown<T>): V | undefined => {
        // Not before the row it belongs to, unless that is out of sight above it
        if (line === undefined || !open.has(from.id)) return undefined;
        if (!isMany && !rows.has(from.id)) return undefined;
        const before = keptLines.get(from.id);
        const isSame = before !== undefined && before.by === by && isSameRow(before.from, from);
        const kept = isSame ? before : { from, by, view: line(from) };
        lines.set(from.id, kept);
        return kept.view;
      };
      let i = 0;
      /** The rows of one level, from the one at `i`. */
      const drawLevel = (level: number): Part<V>[] => {
        const parts: Part<V>[] = [];
        // oxlint-disable-next-line no-restricted-syntax -- drawing the rows inside moves `i` on
        for (let from = list[i]; from?.level === level; from = list[i]) {
          add(parts, drawRow(from, i));
          i += 1;
          const inside = list[i]?.level === level + 1 ? drawLevel(level + 1) : [];
          const words = drawLine(from);
          if (words !== undefined) inside.push(words);
          if (inside.length > 0) add(parts, drawGroup(from.id, inside));
        }
        return parts;
      };
      const parts = drawLevel(1);
      keptRows = rows;
      keptLines = lines;
      keptGroups = groups;
      isWhole = rows.size === list.length;
      const later = isMany ? 'sight' : 'round';
      return { parts, next: isWhole ? 'none' : later };
    },
  };
}
