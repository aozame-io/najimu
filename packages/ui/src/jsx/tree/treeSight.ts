/** Finds out which rows are in sight, once some that are left out come close to it. */
import { AREA, LIST } from '../../drag/names';
import { MARGIN, sightOf, type Heights } from '../lists/sight';
import type { Range } from './treeRows';

const gapOf = (gap: Element): [from: number, count: number] => {
  const [from = 0, count = 0] = (gap instanceof HTMLElement ? (gap.dataset['gap'] ?? '') : '')
    .split(' ')
    .map(Number);
  return [from, count];
};

const isGapRow = (one: Element): boolean =>
  one instanceof HTMLElement && one.dataset['gap'] !== undefined;

/** Which of the rows of a gap are between `top` and `bottom`, from how much of its height is. */
function rangeIn(gap: Element, box: DOMRect, { top, bottom }: Heights): Range {
  const [from, count] = gapOf(gap);
  const placeOf = (y: number): number =>
    Math.min(count, Math.max(0, ((y - box.top) / box.height) * count));
  const [first, last] = [Math.floor(placeOf(top)), Math.ceil(placeOf(bottom))];
  // One that only just comes in sight counts too
  return first < last
    ? [from + first, from + last]
    : [from + Math.min(first, count - 1), from + Math.min(first, count - 1) + 1];
}

/** From the first row in sight to the last. Undefined: none of them is left out. */
function rangeInSight(tree: HTMLElement): Range | undefined {
  const sight = sightOf(tree);
  let place = 0;
  const near = [...tree.querySelectorAll('[role="treeitem"], [data-gap]')].flatMap((one) => {
    const box = one.getBoundingClientRect();
    const isNear = box.height > 0 && box.bottom >= sight.top && box.top <= sight.bottom;
    const isGap = isGapRow(one);
    const [from, count] = isGap ? gapOf(one) : [place, 1];
    place = from + count;
    const range: Range = isGap ? rangeIn(one, box, sight) : [from, place];
    return isNear ? [{ isGap, range }] : [];
  });
  return near.some(({ isGap }) => isGap)
    ? [
        Math.min(...near.map(({ range }) => range[0])),
        Math.max(...near.map(({ range }) => range[1])),
      ]
    : undefined;
}

type Told = { onSeen: (range: Range) => void; onAll: () => void };
export type GapWatch = {
  /** After each time the tree is drawn. `onSeen` and `onAll` are those of the last time. */
  update: (tree: HTMLElement, told: Told) => void;
  stop: () => void;
};

/**
 * Calls `onSeen` with what is in sight, from the first row to the last, when some of it is left out or
 * close to that. What is dragged goes to a place among the elements on the page, so a tree in a drag
 * area needs all of them. Then it calls `onAll`, and where it cannot be told what is in sight.
 *
 * An app may draw the tree on every move of the pointer. While the gaps are the same, so is the observer:
 * a new one has the browser look at each of them again.
 */
export function createGapWatch(): GapWatch {
  let watcher: IntersectionObserver | undefined;
  let watched: { gap: HTMLElement; is: string | undefined }[] = [];
  let last: Told | undefined;
  const stop = (): void => {
    watcher?.disconnect();
    watcher = undefined;
    watched = [];
  };
  const tell = (tree: HTMLElement, entries: IntersectionObserverEntry[]): void => {
    if (tree.closest(`${AREA}, ${LIST}`) !== null) {
      last?.onAll();
      return;
    }
    if (!entries.some((one) => one.isIntersecting)) return;
    // Where it is now: since the browser looked, someone may have scrolled far away from there
    const range = rangeInSight(tree);
    // It may be close to one all the same, and does not tell of that again: the next draw asks anew
    if (range === undefined) watched = [];
    else last?.onSeen(range);
  };
  return {
    update: (tree, told) => {
      last = told;
      if (typeof IntersectionObserver === 'undefined') {
        told.onAll();
        return;
      }
      const gaps = [...tree.querySelectorAll<HTMLElement>('[data-gap]')];
      const isSame =
        watcher !== undefined &&
        gaps.length === watched.length &&
        gaps.every((gap, i) => gap === watched[i]?.gap && gap.dataset['gap'] === watched[i].is);
      if (isSame) return;
      stop();
      const margin = `${String(MARGIN * 100)}%`;
      // The second is the same for the box that the tree scrolls in
      const options: IntersectionObserverInit & { scrollMargin: string } = {
        rootMargin: margin,
        scrollMargin: margin,
      };
      const made = new IntersectionObserver((entries) => tell(tree, entries), options);
      gaps.forEach((gap) => made.observe(gap));
      watcher = made;
      watched = gaps.map((gap) => ({ gap, is: gap.dataset['gap'] }));
    },
    stop,
  };
}
