/** Which rows of a long table are on the page, and how high the others would be. */

/** The places of some rows: from the first to the one after the last. */
export type Range = readonly [from: number, to: number];

/**
 * With more rows than this, only those near what is in sight are on the page, unless the app says otherwise.
 * With 200 rows of 7 cells, drawing and sorting all of them took less than a tenth of a second (2026-12-30).
 */
export const MANY = 200;
/** Drawn before it is known what is in sight. */
export const AT_FIRST: Range = [0, 30];
/** On either side of a row that stays because it has the focus, so that the Tab key goes on to the next one. */
const BESIDE = 2;
/** The height of a row before one was measured, in pixels. */
const GUESS = 44;

export type Heights = {
  /** The height of a row: its own once it was drawn, else that of a usual one. */
  of: (id: string) => number;
  measure: (heights: readonly (readonly [id: string, height: number])[]) => void;
  /** Says what a usual row has, while none was measured. */
  guess: (height: number) => void;
  isKnown: () => boolean;
  /** Rows wrap in another way in another width. */
  forget: () => void;
};

export function createHeights(): Heights {
  const known = new Map<string, number>();
  /** Stays as it is: with each change of it, all that is in sight would move. */
  let usual: number | undefined;
  return {
    of: (id) => known.get(id) ?? usual ?? GUESS,
    measure: (heights) => {
      heights.forEach(([id, height]) => {
        known.set(id, height);
      });
      // The one in the middle: one row with open details says nothing about the others
      const middle = heights.map(([, height]) => height).toSorted((a, b) => a - b);
      usual ??= middle[Math.floor(middle.length / 2)];
    },
    guess: (height) => {
      usual ??= height;
    },
    isKnown: () => usual !== undefined,
    forget: () => {
      known.clear();
      usual = undefined;
    },
  };
}

/** The rows between `top` and `bottom`, from the top of the first one. At least one: the nearest. */
export function rowsAt(
  count: number,
  heightAt: (at: number) => number,
  top: number,
  bottom: number,
): Range {
  let from = 0;
  let end = heightAt(0);
  // oxlint-disable-next-line no-restricted-syntax -- goes down row by row
  while (end <= top && from < count - 1) {
    from += 1;
    end += heightAt(from);
  }
  let to = from + 1;
  // oxlint-disable-next-line no-restricted-syntax -- the same
  while (end < bottom && to < count) {
    end += heightAt(to);
    to += 1;
  }
  return [from, to];
}

const within = ([from, to]: Range, count: number): Range => [
  Math.max(0, Math.min(from, count)),
  Math.min(count, to),
];

/** Whether the rows that are needed are all among those that are drawn. */
export const covers = (drawn: Range, needed: Range): boolean =>
  drawn[0] <= needed[0] && drawn[1] >= needed[1];

/**
 * As many again on both sides, so that not every bit of a scroll draws again. With a third of it a slow
 * scroll was 40% more work, and with twice as much hardly less.
 */
export const withRoom = ([from, to]: Range): Range => [
  Math.max(0, from - (to - from)),
  2 * to - from,
];

/** The rows to draw, from top to bottom: those in sight, and those at the places in `held`. */
export function partsOf(count: number, seen: Range, held: readonly number[]): Range[] {
  // Fewer rows than before: where the end is now is looked up once they are drawn
  const start = seen[0] < count ? seen : AT_FIRST;
  const all = [
    start,
    ...held.filter((at) => at >= 0).map((at): Range => [at - BESIDE, at + BESIDE + 1]),
  ]
    .map((range) => within(range, count))
    .filter(([from, to]) => from < to)
    .toSorted((a, b) => a[0] - b[0]);
  const parts: Range[] = [];
  all.forEach(([from, to]) => {
    const last = parts.at(-1);
    if (last !== undefined && from <= last[1])
      parts[parts.length - 1] = [last[0], Math.max(last[1], to)];
    else parts.push([from, to]);
  });
  return parts;
}
