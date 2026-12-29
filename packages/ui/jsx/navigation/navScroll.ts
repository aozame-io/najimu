/** The part that scrolls around a `NavList`, in a `Sidebar` and at the side of an `AppLayout`. */

/** On that part, so that a list scrolls it and never the page. */
export const SCROLLS = { 'data-nav-scroll': '' } as const;

/** Scrolls so far that the page that is shown can be seen. */
export function showCurrent(inside: Element | null): void {
  const box = inside?.closest<HTMLElement>('[data-nav-scroll]');
  const row = box?.querySelector('[aria-current="page"]');
  if (box === null || box === undefined || row === null || row === undefined) return;
  const [outer, own] = [box.getBoundingClientRect(), row.getBoundingClientRect()];
  if (own.top >= outer.top && own.bottom <= outer.bottom) return;
  // In the middle, with what is around it
  box.scrollTop += own.top - outer.top - (outer.height - own.height) / 2;
}
