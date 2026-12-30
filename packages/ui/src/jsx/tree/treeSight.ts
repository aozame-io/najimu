/** Finds out which rows are in sight, once some that are left out come close to it. */
import { AREA, LIST } from '../../drag/names';
import type { Range } from './treeRows';

/** How far outside of a box that shows some of the tree a row counts as in sight, by its height. */
const MARGIN = 0.25;

const gapOf = (gap: Element): [from: number, count: number] => {
  const [from = 0, count = 0] = (gap instanceof HTMLElement ? (gap.dataset['gap'] ?? '') : '')
    .split(' ')
    .map(Number);
  return [from, count];
};

const isGapRow = (one: Element): boolean =>
  one instanceof HTMLElement && one.dataset['gap'] !== undefined;

/** What an `overflow` is called that cuts off what is outside of the box. */
const CUTS = /^(?:auto|scroll|hidden|clip)$/u;

type Heights = Pick<DOMRect, 'top' | 'bottom'>;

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

/** A little more than the browser counts, not less: it does not tell again of a gap it told of. */
const withMargin = ({ top, bottom }: Heights): Heights => {
  const margin = (bottom - top) * MARGIN + 2;
  return { top: top - margin, bottom: bottom + margin };
};

/**
 * What shows of the tree and the margin around it, as the browser works it out for the observer: the
 * boxes around the tree that scroll cut off what is outside of them.
 */
function sightOf(tree: HTMLElement): Heights {
  let sight = withMargin({ top: 0, bottom: innerHeight });
  // What the page and its body do is up to the window, which is there already
  const page = new Set<Element | null>([null, document.body, document.documentElement]);
  // oxlint-disable-next-line no-restricted-syntax -- walks outward from box to box
  for (let box = tree.parentElement; !page.has(box); box = box?.parentElement ?? null) {
    if (box === null || !CUTS.test(getComputedStyle(box).overflowY)) continue;
    const cut = withMargin(box.getBoundingClientRect());
    sight = { top: Math.max(sight.top, cut.top), bottom: Math.min(sight.bottom, cut.bottom) };
  }
  return sight;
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

/**
 * Calls `onSeen` with what is in sight, from the first row to the last, when some of it is left out or
 * close to that. What is dragged goes to a place among the elements on the page, so a tree in a drag
 * area needs all of them. Then it calls `onAll`, and where it cannot be told what is in sight.
 */
export function watchGaps(
  tree: HTMLElement,
  { onSeen, onAll }: { onSeen: (range: Range) => void; onAll: () => void },
): () => void {
  if (typeof IntersectionObserver === 'undefined') {
    onAll();
    return () => undefined;
  }
  const margin = `${String(MARGIN * 100)}%`;
  // The second is the same for the box that the tree scrolls in
  const options: IntersectionObserverInit & { scrollMargin: string } = {
    rootMargin: margin,
    scrollMargin: margin,
  };
  const watcher = new IntersectionObserver((entries) => {
    if (tree.closest(`${AREA}, ${LIST}`) !== null) {
      onAll();
      return;
    }
    if (!entries.some((one) => one.isIntersecting)) return;
    // Where it is now: since the browser looked, someone may have scrolled far away from there
    const range = rangeInSight(tree);
    if (range !== undefined) onSeen(range);
  }, options);
  tree.querySelectorAll('[data-gap]').forEach((gap) => watcher.observe(gap));
  return () => watcher.disconnect();
}
