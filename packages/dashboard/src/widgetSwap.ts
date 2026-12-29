/** What a widget that is moved, or gets another size, makes of the others. All of it counts in cells. */
import {
  isOver,
  readSpots,
  rowAfter,
  settled,
  type Limits,
  type Size,
  type Spot,
} from './widgetGrid';

const without = (spots: readonly Spot[], ...ids: string[]): Spot[] =>
  spots.filter(({ id }) => !ids.includes(id));

/** How much of the smaller one of two is covered, from 0 to 1. */
function covered(a: Spot, b: Spot): number {
  const side = (at: 'column' | 'row', size: keyof Size): number =>
    Math.max(0, Math.min(a[at] + a[size], b[at] + b[size]) - Math.max(a[at], b[at]));
  const shared = side('column', 'width') * side('row', 'height');
  return shared / Math.min(a.width * a.height, b.width * b.height);
}
/** From here on it is over the other one, and not only at its edge. */
const OVER = 0.5;

/**
 * Two change their places, whatever their sizes. Side by side, or one below the other, they take the
 * same room together as before, so that no other has to move.
 */
function swapped(from: Spot, other: Spot, columns: number): [moved: Spot, other: Spot] {
  const side = (at: 'column' | 'row', size: keyof Size): [number, number] => {
    const isBeside = from[at] + from[size] <= other[at] || other[at] + other[size] <= from[at];
    if (!isBeside) return [other[at], from[at]];
    return from[at] < other[at]
      ? [other[at] + other[size] - from[size], from[at]]
      : [other[at], from[at] + from[size] - other[size]];
  };
  const isInRow = from.row < other.row + other.height && other.row < from.row + from.height;
  const [column, otherColumn] = isInRow ? side('column', 'width') : [other.column, from.column];
  const [row, otherRow] = isInRow ? [other.row, from.row] : side('row', 'height');
  const inside = (at: number, { width }: Size): number =>
    Math.max(1, Math.min(at, columns + 1 - width));
  return [
    { ...from, column: inside(column, from), row: Math.max(1, row) },
    { ...other, column: inside(otherColumn, other), row: Math.max(1, otherRow) },
  ];
}

/** The smallest place that holds all of them. */
function around(spots: readonly Spot[]): Spot {
  const column = Math.min(...spots.map((one) => one.column));
  const row = Math.min(...spots.map((one) => one.row));
  const width = Math.max(...spots.map((one) => one.column + one.width)) - column;
  return { id: '', column, row, width, height: rowAfter(spots) - row };
}

/** Only a little over the edge of others: right beside them, if there is room. */
function beside(moved: Spot, others: readonly Spot[], columns: number): Spot | undefined {
  const blocking = others.filter((other) => isOver(moved, other));
  const ways = [
    { ...moved, column: Math.min(...blocking.map(({ column }) => column)) - moved.width },
    { ...moved, column: Math.max(...blocking.map(({ column, width }) => column + width)) },
    { ...moved, row: Math.min(...blocking.map(({ row }) => row)) - moved.height },
    { ...moved, row: Math.max(...blocking.map(({ row, height }) => row + height)) },
  ];
  const far = (to: Spot): number =>
    Math.abs(to.column - moved.column) + Math.abs(to.row - moved.row);
  const [nearest] = ways
    .filter(
      (to) =>
        to.column >= 1 &&
        to.row >= 1 &&
        to.column + to.width <= columns + 1 &&
        !others.some((other) => isOver(to, other)),
    )
    .toSorted((a, b) => far(a) - far(b));
  return nearest;
}

/**
 * While a widget is over a cell, and after it was let go there. Over another one, the two change their
 * places. Only at its edge, it goes right beside it. A new one has no place to give: the others go down.
 */
export function placed(
  spots: readonly Spot[],
  moved: Spot,
  /** `keys`: a step is no accident, and changes places at once. */
  { columns, by }: { columns: number; by: 'pointer' | 'keys' },
): Spot[] {
  const from = spots.find(({ id }) => id === moved.id);
  const others = without(spots, moved.id);
  const [most] = others
    .filter((one) => isOver(one, moved))
    .toSorted((a, b) => covered(b, moved) - covered(a, moved));
  if (most === undefined) return readSpots([...others, moved]);
  if (covered(most, moved) < OVER && by === 'pointer') {
    const free = beside(moved, others, columns);
    // Back where it came from is no answer: it was moved
    const isBack = free?.column === from?.column && free?.row === from?.row;
    if (free !== undefined && !isBack) return readSpots([...others, free]);
  }
  if (from === undefined) return settled([moved], others);
  // Several at once change places as one, and stay as they are to each other
  const over = others.filter((one) => one === most || covered(one, moved) >= OVER);
  const group = around(over);
  const [first, to] = swapped(from, group, columns);
  const ids = over.map(({ id }) => id);
  const rest = over.map(({ id, column, row, width, height }): Spot => ({
    id,
    column: column + to.column - group.column,
    row: row + to.row - group.row,
    width,
    height,
  }));
  return settled([first], [...rest, ...without(others, ...ids)]);
}

/** With another size. Those in its way go down. */
export const grown = (spots: readonly Spot[], spot: Spot): Spot[] =>
  settled([spot], without(spots, spot.id));

/** How large it can be pulled at a side: to the edge of the dashboard, and at its top to the one above. */
export function limitsAt(
  { min, max }: Limits,
  spot: Spot,
  { x, y }: { x: number; y: number },
  { spots, columns }: { spots: readonly Spot[]; columns: number },
): Limits {
  const above = spots.filter(
    (one) =>
      one.row + one.height <= spot.row &&
      one.column < spot.column + spot.width &&
      spot.column < one.column + one.width,
  );
  const top = Math.max(1, ...above.map(({ row, height }) => row + height));
  const wide = x < 0 ? spot.column + spot.width - 1 : columns + 1 - spot.column;
  const high = y < 0 ? spot.row + spot.height - top : max.height;
  return {
    min,
    max: {
      width: Math.max(min.width, Math.min(max.width, wide)),
      height: Math.max(min.height, Math.min(max.height, high)),
    },
  };
}
