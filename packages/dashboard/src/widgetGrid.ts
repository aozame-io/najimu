/**
 * Where the widgets of a `WidgetDashboard` are, and what a move makes of them. All of it counts in
 * cells, from 1. Nothing here knows a page.
 *
 * Every list that comes out of here is in the order in which it is read: from row to row, and from
 * column to column in it. No two widgets overlap. What the user leaves empty stays empty.
 */
import type { DashboardWidget, WidgetCells } from './widgetTypes';

export type Size = { width: number; height: number };
export type Cell = { column: number; row: number };
export type Spot = { id: string } & Cell & Size;
type Known = { id: string; column?: number | undefined; row?: number | undefined } & Size;

/** From one dot to the next, in px, where the app does not say it. */
const STEP = 16;
/** Up to here widgets can touch each other: how much room is between them is up to the user. */
const FINE = 24;
/** Before the page has said how wide it is, and nothing is on it. */
const COLUMNS = 60;
const MOST = 200;

const whole = (value: number, least: number, most: number): number =>
  Number.isFinite(value) ? Math.min(most, Math.max(least, Math.round(value))) : least;

export const cellsOf = (given: WidgetCells | undefined): Size => ({
  width: whole(given?.width ?? STEP, 8, 1000),
  height: whole(given?.height ?? STEP, 8, 1000),
});
/** The room between two cells, in px. */
export const gapOf = (step: number): number => (step <= FINE ? 0 : STEP);
/** How many cells are left free beside a widget that nobody has put where it is. */
export const padOf = (cell: Size): Size => ({
  width: cell.width <= FINE ? 1 : 0,
  height: cell.height <= FINE ? 1 : 0,
});
/** How many cells take so many px. */
export const cellsFor = (px: number, step: number, gap = gapOf(step)): number =>
  Math.ceil((px + gap) / step - 0.01);

export type Limits = { min: Size; max: Size };

/** Between which sizes a widget can be. How much room what is in it needs is seen on the page (widgetFit.ts). */
export function limitsOf({ minSize, maxSize }: DashboardWidget, cell: Size): Limits {
  const side = (name: keyof Size, px: number) => {
    const max = whole(maxSize?.[name] ?? MOST, 1, MOST);
    const min = whole(minSize?.[name] ?? Math.min(max, cellsFor(px, cell[name])), 1, MOST);
    return { min, max: Math.max(min, max) };
  };
  const [width, height] = [side('width', 48), side('height', 32)];
  return {
    min: { width: width.min, height: height.min },
    max: { width: width.max, height: height.max },
  };
}

export const fitting = ({ width, height }: Size, { min, max }: Limits): Size => ({
  width: whole(width, min.width, max.width),
  height: whole(height, min.height, max.height),
});

/** The size of a widget, whatever was saved. */
export const sizeOf = (
  widget: DashboardWidget,
  saved: { width?: number | undefined; height?: number | undefined },
  cell: Size,
): Size =>
  fitting(
    {
      width: saved.width ?? widget.width ?? cellsFor(230, cell.width),
      height: saved.height ?? widget.height ?? cellsFor(140, cell.height),
    },
    limitsOf(widget, cell),
  );

export const isOver = (a: Cell & Size, b: Cell & Size): boolean =>
  a.column < b.column + b.width &&
  b.column < a.column + a.width &&
  a.row < b.row + b.height &&
  b.row < a.row + a.height;
const inReading = (a: Cell, b: Cell): number => a.row - b.row || a.column - b.column;
export const readSpots = (spots: readonly Spot[]): Spot[] => spots.toSorted(inReading);
const isCell = (value: number | undefined): value is number =>
  value !== undefined && Number.isFinite(value) && value >= 1;

/** The row below the last widget. */
export const rowAfter = (spots: readonly (Cell & Size)[]): number =>
  Math.max(1, ...spots.map(({ row, height }) => row + height));
/** The last column that something was put in. */
export const extentOf = (
  items: readonly { column?: number | undefined; width: number }[],
): number =>
  Math.max(0, ...items.map(({ column, width }) => (isCell(column) ? column + width - 1 : 0)));

/** Where `one` goes when the others stay: down, until nothing is in its way. */
function sunk(one: Spot, others: readonly Spot[]): Spot {
  const blocking = others.filter((other) => isOver(one, other));
  return blocking.length === 0 ? one : sunk({ ...one, row: rowAfter(blocking) }, others);
}
/** `first` stay where they are. The others make way for them, and for each other. */
export function settled(first: readonly Spot[], others: readonly Spot[]): Spot[] {
  const done = [...first];
  readSpots(others).forEach((one) => {
    done.push(sunk(one, done));
  });
  return readSpots(done);
}

const padded = <T extends Size>(one: T, pad: Size): T => ({
  ...one,
  width: one.width + pad.width,
  height: one.height + pad.height,
});
/** The first cell with enough room, from `from` on. */
export function roomFrom(
  from: Cell,
  size: Size,
  others: readonly Spot[],
  { columns, pad }: { columns: number; pad: Size },
): Cell {
  const { row, column } = from;
  const ends = others.map((other) => other.row + other.height).filter((end) => end > row);
  const free = Array.from({ length: Math.max(1, columns + 1 - size.width) }, (_, at) => at + 1)
    .filter((at) => at >= column)
    .find((at) => {
      const here = padded({ column: at, row, width: size.width, height: size.height }, pad);
      return !others.some((other) => isOver(here, padded(other, pad)));
    });
  if (free !== undefined) return { column: free, row };
  // From the first column on, there is no more room before one of the others ends
  const next = column > 1 ? row + 1 : Math.min(...ends);
  return roomFrom({ column: 1, row: Number.isFinite(next) ? next : row + 1 }, size, others, {
    columns,
    pad,
  });
}

/** Where the widgets are, whatever was saved. One without a place gets the first room that is free. */
export function arrange(items: readonly Known[], columns: number, pad: Size): Spot[] {
  const [known, others]: [Spot[], Known[]] = [[], []];
  items.forEach((item) => {
    const { id, column, row, width, height } = item;
    if (isCell(column) && isCell(row))
      known.push({ id, column: Math.round(column), row: Math.round(row), width, height });
    else others.push(item);
  });
  const spots = settled([], known);
  others.forEach(({ id, width, height }) => {
    const size = { width: Math.min(width, Math.max(columns, extentOf(spots))), height };
    spots.push({ id, ...roomFrom({ column: 1, row: 1 }, size, spots, { columns, pad }), ...size });
  });
  return readSpots(spots);
}

/** How many columns there are, and whether what was arranged can be shown as it is. */
export type Shown = { columns: number; how: 'whole' | 'flowing' | 'stacked' };

/** On something this narrow each widget is as wide as the page. */
const PHONE = 520;
/** How much narrower than they should be the cells get before the arrangement gives way. */
const NARROWER = 0.9;

/**
 * As many columns as fit into the width, and as many as were used: the arrangement stays the same as
 * long as its cells do not get too narrow for it, and comes back with the room. While it is edited it
 * always stays: else it would be another one that is saved.
 */
export function shownIn(
  width: number | undefined,
  /** The last column that something is in. */
  extent: number,
  cell: Size,
  isEditing: boolean,
): Shown {
  if (width === undefined) return { columns: Math.max(extent, COLUMNS), how: 'whole' };
  const fit = Math.max(1, Math.floor((width + gapOf(cell.width)) / cell.width));
  if (isEditing || extent <= fit) {
    const isStacked = !isEditing && width < PHONE;
    return { columns: Math.max(extent, fit), how: isStacked ? 'stacked' : 'whole' };
  }
  if (width < PHONE) return { columns: fit, how: 'stacked' };
  const least = extent * cell.width * NARROWER - gapOf(cell.width);
  return width >= least ? { columns: extent, how: 'whole' } : { columns: fit, how: 'flowing' };
}

/** Where there is no room for the arrangement: one after the other, as they are read in it. */
export function flowed(spots: readonly Spot[], { columns, how }: Shown, pad: Size): Spot[] {
  if (how === 'whole') return [...spots];
  const done: Spot[] = [];
  let next: Cell = { column: 1, row: 1 };
  spots.forEach(({ id, width, height }) => {
    const size = { width: how === 'stacked' ? columns : Math.min(width, columns), height };
    next = roomFrom(next, size, done, { columns, pad });
    done.push({ id, ...next, ...size });
  });
  return done;
}

/** A name for one more of them that none has yet: `orders`, `orders-2`. */
export function nameFor(widget: string, taken: readonly { id: string }[]): string {
  const known = new Set(taken.map(({ id }) => id));
  if (!known.has(widget)) return widget;
  const names = Array.from({ length: known.size + 1 }, (_, at) => `${widget}-${String(at + 2)}`);
  return names.find((name) => !known.has(name)) ?? widget;
}
