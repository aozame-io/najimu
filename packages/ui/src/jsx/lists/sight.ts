/** Finds out which part of a long list or table is in sight, whatever scrolls around it. */

/** How far outside of a box that shows some of it something counts as in sight, by the height of the box. */
export const MARGIN = 0.25;

/** What an `overflow` is called that cuts off what is outside of the box. */
const CUTS = /^(?:auto|scroll|hidden|clip)$/u;

export type Heights = Pick<DOMRect, 'top' | 'bottom'>;

/** A little more than the browser counts, not less: it does not tell again of a gap it told of. */
const withMargin = ({ top, bottom }: Heights): Heights => {
  const margin = (bottom - top) * MARGIN + 2;
  return { top: top - margin, bottom: bottom + margin };
};

/**
 * What shows of an element and the margin around it, as the browser works it out for an observer: the
 * boxes around the element that scroll cut off what is outside of them.
 */
export function sightOf(el: HTMLElement): Heights {
  let sight = withMargin({ top: 0, bottom: innerHeight });
  // What the page and its body do is up to the window, which is there already
  const page = new Set<Element | null>([null, document.body, document.documentElement]);
  // oxlint-disable-next-line no-restricted-syntax -- walks outward from box to box
  for (let box = el.parentElement; !page.has(box); box = box?.parentElement ?? null) {
    if (box === null || !CUTS.test(getComputedStyle(box).overflowY)) continue;
    const cut = withMargin(box.getBoundingClientRect());
    sight = { top: Math.max(sight.top, cut.top), bottom: Math.min(sight.bottom, cut.bottom) };
  }
  return sight;
}
