/** Finds out which of the rows that are left out come in sight. */
import { AREA, LIST } from '../../drag/names';
import type { Range } from './treeRows';

/** How far outside of what shows a row counts as in sight, so that scrolling meets no gap. */
const MARGIN = 600;

const gapOf = (gap: Element): number[] =>
  (gap instanceof HTMLElement ? (gap.dataset['gap'] ?? '') : '').split(' ').map(Number);

/**
 * How many rows can be in sight, or close to it, at one time. Nothing that scrolls shows more than the
 * window does.
 */
function roomFor(tree: HTMLElement, { target, boundingClientRect }: IntersectionObserverEntry) {
  const [, count = 1] = gapOf(target);
  const drawn = tree.querySelector<HTMLElement>('[data-item]')?.offsetHeight ?? 0;
  const inGap = boundingClientRect.height / count;
  const height = Math.max(1, drawn > 0 ? Math.min(drawn, inGap) : inGap);
  return Math.ceil((innerHeight + 2 * MARGIN) / height);
}

/** Which of the rows of a gap are in sight, from how much of its height is. */
function rangeIn({
  target,
  boundingClientRect,
  intersectionRect,
}: IntersectionObserverEntry): Range {
  const [from = 0, count = 0] = gapOf(target);
  const height = boundingClientRect.height / count;
  const placeOf = (y: number): number => (y - boundingClientRect.top) / height;
  return [
    from + Math.floor(placeOf(intersectionRect.top)),
    from + Math.ceil(placeOf(intersectionRect.bottom)),
  ];
}

/**
 * Calls `onSeen` with the rows that are left out and in sight, and how far from them others can be in
 * sight too. What is dragged goes to a place among
 * the elements on the page, so a tree in a drag area needs all of them. Then it calls `onAll`, and where it cannot be told what is
 * in sight.
 */
export function watchGaps(
  tree: HTMLElement,
  { onSeen, onAll }: { onSeen: (ranges: Range[], room: number) => void; onAll: () => void },
): () => void {
  if (typeof IntersectionObserver === 'undefined') {
    onAll();
    return () => undefined;
  }
  const options: IntersectionObserverInit & { scrollMargin: string } = {
    rootMargin: `${String(MARGIN)}px`,
    // The same for the box that the tree scrolls in
    scrollMargin: `${String(MARGIN)}px`,
  };
  const watcher = new IntersectionObserver((entries) => {
    if (tree.closest(`${AREA}, ${LIST}`) !== null) {
      onAll();
      return;
    }
    const seen = entries.filter((one) => one.isIntersecting && one.boundingClientRect.height > 0);
    const [first] = seen;
    if (first !== undefined) onSeen(seen.map(rangeIn), roomFor(tree, first));
  }, options);
  tree.querySelectorAll('[data-gap]').forEach((gap) => watcher.observe(gap));
  return () => watcher.disconnect();
}
