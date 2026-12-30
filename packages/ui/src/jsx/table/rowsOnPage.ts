/** What a long table reads from the page: where its rows are, and what moves them. */
import { useEffect, useRef } from '#jsx';

import { MARGIN } from '../lists/sight';

/** The place of the row that starts with this element. */
const startOf = (el: Element | undefined): number | undefined => {
  const at = el instanceof HTMLElement ? el.dataset['row'] : undefined;
  return at === undefined ? undefined : Number(at);
};

/** How many pixels on the screen one of the page is, where the page is drawn larger or smaller. */
export const scaleOf = (el: HTMLElement, height: number): number => height / el.offsetHeight || 1;

/** The rows that are drawn, with their heights: from the top of a row to that of what follows it. */
export function heightsIn(body: HTMLElement): (readonly [at: number, height: number])[] {
  const scale = scaleOf(body, body.getBoundingClientRect().height);
  // What is open below a row is a part of it
  const starts = [...body.children].filter(
    (el) => el instanceof HTMLElement && (startOf(el) !== undefined || 'gap' in el.dataset),
  );
  const tops = starts.map((el) => el.getBoundingClientRect().top);
  const { bottom } = body.getBoundingClientRect();
  return starts.flatMap((el, i) => {
    const at = startOf(el);
    return at === undefined ? [] : [[at, ((tops[i + 1] ?? bottom) - (tops[i] ?? 0)) / scale]];
  });
}

/** Whether something is in this row of the table, or in what is open below it. */
function isAtOrBefore(row: Element, target: EventTarget | null): boolean {
  return (
    target instanceof Node &&
    (row.contains(target) ||
      (row.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0)
  );
}

/** The place of the row that something is in. */
export function rowOf(body: HTMLElement, target: EventTarget | null): number | undefined {
  return startOf(
    [...body.children].findLast((el) => startOf(el) !== undefined && isAtOrBefore(el, target)),
  );
}

type Body = { readonly current: HTMLElement | null };

/** Calls `onNear` when the room for rows that are not there comes near, also without a scroll: something above the table closes. */
export function useGapWatch(bodyRef: Body, isOn: boolean, onNear: () => void): void {
  const gapsRef = useRef<{ gaps: Element[]; watch: IntersectionObserver } | undefined>(undefined);
  useEffect(() => {
    // What moves the table without a scroll, such as something above it that closes
    const gaps = isOn ? [...(bodyRef.current?.querySelectorAll(':scope > [data-gap]') ?? [])] : [];
    const last = gapsRef.current;
    if (gaps.length === (last?.gaps.length ?? 0) && gaps.every((gap, i) => gap === last?.gaps[i]))
      return;
    last?.watch.disconnect();
    gapsRef.current = undefined;
    if (gaps.length === 0 || typeof IntersectionObserver === 'undefined') return;
    const margin = `${String(MARGIN * 100)}%`;
    const options: IntersectionObserverInit & { scrollMargin: string } = {
      rootMargin: margin,
      scrollMargin: margin,
    };
    const watch = new IntersectionObserver((entries) => {
      if (entries.some(({ isIntersecting }) => isIntersecting)) onNear();
    }, options);
    gaps.forEach((gap) => watch.observe(gap));
    gapsRef.current = { gaps, watch };
  });
  useEffect(
    () => () => {
      gapsRef.current?.watch.disconnect();
      gapsRef.current = undefined;
    },
    [],
  );
}
