/** A row of tabs that is wider than its place. It has no scrollbar, which would lie over the tabs. */

/** How many px a wheel goes that counts in lines. */
const LINE = 16;

/** Lets a wheel that only goes up and down scroll the row. Returns what stops it. */
export function wheelAlong(list: HTMLElement): () => void {
  const onWheel = (e: WheelEvent): void => {
    if (e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    const isRtl = getComputedStyle(list).direction === 'rtl';
    const before = list.scrollLeft;
    const by = e.deltaY * (e.deltaMode === WheelEvent.DOM_DELTA_LINE ? LINE : 1);
    list.scrollLeft += isRtl ? -by : by;
    // At its end the page goes on
    if (list.scrollLeft !== before) e.preventDefault();
  };
  // React listens without a way to say that the page must stay
  list.addEventListener('wheel', onWheel, { passive: false });
  return () => list.removeEventListener('wheel', onWheel);
}

/** Scrolls so far that the selected tab is seen. Only the row, and never the page. */
export function showTab(list: HTMLElement): void {
  const tab = list.querySelector('[role="tab"][aria-selected="true"]')?.parentElement;
  if (!tab) return;
  const [outer, own] = [list.getBoundingClientRect(), tab.getBoundingClientRect()];
  if (own.left < outer.left) list.scrollLeft += own.left - outer.left;
  else if (own.right > outer.right)
    list.scrollLeft += Math.min(own.right - outer.right, own.left - outer.left);
}
