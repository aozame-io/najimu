/** Finds out which of the rows that are left out come in sight. */
import { AREA, LIST } from '../../drag/names';
import type { Range } from './treeRows';

/** How far outside of what shows a row counts as in sight, so that scrolling meets no gap. */
const MARGIN = '600px';

/** Which of the rows of a gap are in sight, from how much of its height is. */
function rangeIn({
  target,
  boundingClientRect,
  intersectionRect,
}: IntersectionObserverEntry): Range {
  const [from = 0, count = 0] = (target instanceof HTMLElement ? (target.dataset['gap'] ?? '') : '')
    .split(' ')
    .map(Number);
  const height = boundingClientRect.height / count;
  const placeOf = (y: number): number => (y - boundingClientRect.top) / height;
  return [
    from + Math.floor(placeOf(intersectionRect.top)),
    from + Math.ceil(placeOf(intersectionRect.bottom)),
  ];
}

/** Whether it can be told what is in sight. Elsewhere all rows are drawn. */
export const canSee = (): boolean => typeof IntersectionObserver !== 'undefined';

/**
 * Calls `onSeen` with the rows that are left out and in sight. What is dragged goes to a place among
 * the elements on the page, so a tree in a drag area needs all of them: then it calls `onAll`.
 */
export function watchGaps(
  tree: HTMLElement,
  { onSeen, onAll }: { onSeen: (ranges: Range[]) => void; onAll: () => void },
): () => void {
  const options: IntersectionObserverInit & { scrollMargin: string } = {
    rootMargin: MARGIN,
    // The same for the box that the tree scrolls in
    scrollMargin: MARGIN,
  };
  const watcher = new IntersectionObserver((entries) => {
    if (tree.closest(`${AREA}, ${LIST}`) !== null) {
      onAll();
      return;
    }
    const seen = entries.filter((one) => one.isIntersecting && one.boundingClientRect.height > 0);
    if (seen.length > 0) onSeen(seen.map(rangeIn));
  }, options);
  tree.querySelectorAll('[data-gap]').forEach((gap) => watcher.observe(gap));
  return () => watcher.disconnect();
}
