/** Which rows of a tree are drawn now, and which are left as they are. There can be thousands. */
import { shownItems, type Shown, type TreeItem } from './treeNav';

/** New rows drawn at first: more than fit on a screen, and few enough for one frame. */
const AT_FIRST = 100;
/** New rows drawn in each round after it, a few frames long. */
const AFTER = 300;
/** Rows drawn on either side of the one the Tab key comes to, before it is known what is in sight. */
const AROUND = 50;
/** On either side of those in sight and close to it: a sixth of them, and at least this many. */
const ROOM = 6;
/** With more rows than this, only those near what is in sight are drawn, unless the app says otherwise. */
const MANY = 2000;

type ShownRows<T extends TreeItem> = {
  list: Shown<T>[];
  open: ReadonlySet<string>;
  /** Where an item is in the list. Undefined: it does not show. */
  placeOf: (id: string) => number | undefined;
};

/** Few are asked for: to look through the list is quicker than to write down the place of each. */
function placesIn(list: readonly Shown[]): (id: string) => number | undefined {
  const known = new Map<string, number>();
  return (id) => {
    const place = known.get(id) ?? list.findIndex((one) => one.id === id);
    known.set(id, place);
    return place < 0 ? undefined : place;
  };
}

/**
 * Rows that are left out for now: how many, the place of the first in the list, and how many headings
 * are among them.
 */
export type Gap = { gap: number; from: number; heads: number };
/** Something drawn, or what is left out there. */
export type Part<V> = V | Gap;
export const isGap = (part: unknown): part is Gap =>
  typeof part === 'object' && part !== null && 'gap' in part;

/** The places of some rows in the list: from the first to the one after the last. */
export type Range = readonly [from: number, to: number];
/** What was in sight, or close to it, while the list was this one. */
export type Seen = { list: readonly Shown[]; range: Range };

type Next = 'none' | 'round' | 'sight';

export type RowState = { open: boolean; selected: boolean; current: boolean };

type Draw<T extends TreeItem, V> = {
  selected: string | undefined;
  /** The row the Tab key comes to. */
  at: string | undefined;
  /**
   * The last two times, the newest first. What is drawn can be higher than its gap was, and push what
   * was in sight out of it: the time before keeps that from going and coming in turn.
   */
  seen: readonly Seen[];
  /** All rows are needed, however many there are. */
  all: boolean;
  /** Up to this many rows, all of them are drawn. */
  wholeUpTo?: number | undefined;
  row: (row: Shown<T>, state: RowState) => V;
  /** Draws what is in an open item. */
  group: (id: string, parts: Part<V>[]) => V;
  /** Draws a heading, and what is under it. */
  section: (item: T, parts: Part<V>[]) => V;
  /** Draws the line in an open item whose content is on its way. Undefined: there is none. */
  line?: ((row: Shown<T>) => V | undefined) | undefined;
  /** While this is the same, a row with the same state is too. */
  by: unknown;
};

type KeptRow<V> = RowState & { from: Shown; by: unknown; view: V };
type KeptLine<V> = { from: Shown; by: unknown; view: V | undefined };
type KeptGroup<V> = { of: unknown; parts: Part<V>[]; view: V };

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
  a.item === b.item &&
  a.level === b.level &&
  a.flat === b.flat &&
  a.place === b.place &&
  a.count === b.count;

/** Leaves rows out. Those one after the other are one gap, which only this list has: it can grow. */
function leaveOut<V>(parts: Part<V>[], more: Gap): void {
  const last = parts.at(-1);
  if (isGap(last)) {
    last.gap += more.gap;
    last.heads += more.heads;
  } else parts.push({ ...more });
}

const isSamePart = (a: unknown, b: unknown): boolean =>
  a === b || (isGap(a) && isGap(b) && a.gap === b.gap && a.from === b.from && a.heads === b.heads);

const isIn = (i: number, ranges: readonly Range[]): boolean =>
  ranges.some(([from, to]) => i >= from && i < to);
const withRoom = ([from, to]: Range): Range => {
  const room = Math.max(ROOM, Math.ceil((to - from) / 6));
  return [from - room, to + room];
};
/** Whether one is at most as far from the other as that one is long: someone scrolled a little. */
const isBeside = ([from, to]: Range, other: Range): boolean =>
  from < other[1] + (other[1] - other[0]) && to > other[0] - (other[1] - other[0]);

/**
 * Where what was in sight is now. An app that makes its items anew each time gives another list each
 * time, with the same rows in it.
 */
function rangeNow(
  { list, range }: Seen,
  now: readonly Shown[],
  placeOf: (id: string) => number | undefined,
): Range | undefined {
  if (list === now) return range;
  const [from, to] = range;
  const placeNow = (i: number): number | undefined => {
    const id = list[i]?.id;
    return id === undefined || now[i]?.id === id ? i : placeOf(id);
  };
  const [first, last] = [placeNow(from), placeNow(to - 1)];
  const start = first ?? (last === undefined ? undefined : last - (to - 1 - from));
  // What opened in between does not make it longer
  return start === undefined
    ? undefined
    : [start, Math.max(start, Math.min(last ?? Infinity, start + to - 1 - from)) + 1];
}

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
          rows: { list, open, placeOf: placesIn(list) },
        };
      }
      return last.rows;
    },
    hold: (by, id) => {
      held[by] = id;
    },
    draw: (
      { list, open, placeOf },
      { selected, at, seen, all, wholeUpTo = MANY, row, group, section, line, by },
    ) => {
      const rows = new Map<string, KeptRow<V>>();
      const lines = new Map<string, KeptLine<V>>();
      const groups = new Map<string, KeptGroup<V>>();
      const middle = at === undefined ? 0 : (placeOf(at) ?? 0);
      const isMany = !all && list.length > wholeUpTo;
      const [now, earlier] = isMany ? seen.map((one) => rangeNow(one, list, placeOf)) : [];
      const isSeen = now !== undefined;
      /** What is drawn when it is not there yet, and what stays when it is. */
      const near: Range[] = [isSeen ? withRoom(now) : [middle - AROUND, middle + AROUND + 1]];
      const stays = [...near];
      if (isSeen && earlier !== undefined && isBeside(earlier, now)) stays.push(earlier);
      /** What the row for the Tab key is in: who looks for the chosen one finds the way to it. */
      const around = new Set<string>();
      // oxlint-disable-next-line no-restricted-syntax -- walks outward from parent to parent
      for (let up = list[middle]?.parent; up !== undefined; up = list[placeOf(up) ?? -1]?.parent)
        around.add(up);
      const isKept = (id: string, i: number): boolean =>
        !isSeen ||
        isIn(i, stays) ||
        i === middle ||
        held.focus === id ||
        held.press === id ||
        around.has(id);
      let left = isWhole ? AT_FIRST : AFTER;
      if (isMany && !isWhole) left = 0;
      /** Undefined: it is left out. */
      const drawRow = (from: Shown<T>, i: number): V | undefined => {
        const { id } = from;
        // Most rows of a long list end here
        if (!isKept(id, i)) return undefined;
        const before = keptRows.get(id);
        if (before === undefined) {
          if (left === 0 && !isIn(i, near) && i !== middle && !around.has(id)) return undefined;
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
      /** A folder draws the same for the same parts, and a section also has its heading. */
      const drawGroup = (id: string, parts: Part<V>[], of?: T): V => {
        const before = keptGroups.get(id);
        const isSame =
          before !== undefined &&
          before.of === of &&
          before.parts.length === parts.length &&
          parts.every((part, i) => isSamePart(part, before.parts[i]));
        const kept = isSame
          ? before
          : { of, parts, view: of === undefined ? group(id, parts) : section(of, parts) };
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
      /** The rows of one level, from the one at `i`, or only those in one section of it. */
      const drawLevel = (level: number, under?: T): Part<V>[] => {
        const parts: Part<V>[] = [];
        // oxlint-disable-next-line no-restricted-syntax -- drawing the rows inside moves `i` on
        for (let from = list[i]; from?.level === level; from = list[i]) {
          if (from.under !== under) {
            if (under !== undefined || from.under === undefined) return parts;
            const below = drawLevel(level, from.under);
            const [only] = below;
            if (below.length === 1 && isGap(only))
              leaveOut(parts, { ...only, heads: only.heads + 1 });
            else parts.push(drawGroup(from.under.id, below, from.under));
            continue;
          }
          const view = drawRow(from, i);
          if (view === undefined) leaveOut(parts, { gap: 1, from: i, heads: 0 });
          else parts.push(view);
          i += 1;
          const inside = list[i]?.level === level + 1 ? drawLevel(level + 1) : [];
          const words = drawLine(from);
          if (words !== undefined) inside.push(words);
          const [first] = inside;
          // Nothing of it is drawn yet: it joins the gap around it
          if (inside.length === 1 && isGap(first)) leaveOut(parts, first);
          else if (inside.length > 0) parts.push(drawGroup(from.id, inside));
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
