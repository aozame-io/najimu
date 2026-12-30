/** A layout for rows that scroll sideways: happy-dom lays nothing out, so each child of a row is 100 wide here. */
import { beforeEach } from 'bun:test';

import { one } from '../../../tests/support/stage';

const WIDE = 100;
/** How far each row was scrolled. happy-dom lays nothing out, so the rows get a layout here: each child is 100 wide. */
export const scrolled = new Map<Element, number>();
/** What the device says about motion. */
export const motion = { less: false };
/** How many of the next scrolls halt before they reach another child. */
export const halts = { left: 0 };
/** How many of the next scrolls are only half way when the row is looked at again. */
export const underway = { left: 0 };
/** Where each row is going. */
const goals = new Map<Element, number>();

/** Call it once in a test file, after `setupDom()`. */
export function setupRows(): void {
  beforeEach(() => {
    scrolled.clear();
    motion.less = false;
    halts.left = 0;
    underway.left = 0;
    goals.clear();
    HTMLElement.prototype.getBoundingClientRect = function rect(this: HTMLElement) {
      const row = this.parentElement;
      const at = row === null ? 0 : [...row.children].indexOf(this);
      const left = row !== null && scrolled.has(row) ? at * WIDE - (scrolled.get(row) ?? 0) : 0;
      return new DOMRect(left, 0, WIDE, WIDE);
    };
    const move = (row: HTMLElement, place: number): void => {
      const from = scrolled.get(row) ?? 0;
      const isHalted = halts.left > 0;
      const isUnderway = !isHalted && underway.left > 0;
      if (isHalted) halts.left -= 1;
      if (isUnderway) underway.left -= 1;
      goals.set(row, isHalted ? from : place);
      scrolled.set(row, isHalted ? from : isUnderway ? (from + place) / 2 : place);
      row.dispatchEvent(new Event('scroll'));
    };
    const leftOf = (to: ScrollToOptions | number | undefined): number =>
      typeof to === 'object' ? (to.left ?? 0) : 0;
    Object.defineProperty(HTMLElement.prototype, 'scrollLeft', {
      configurable: true,
      get(this: HTMLElement) {
        return scrolled.get(this) ?? 0;
      },
    });
    HTMLElement.prototype.scrollTo = function scrollTo(
      this: HTMLElement,
      to?: ScrollToOptions | number,
    ) {
      move(this, leftOf(to));
    };
    // As in Safari: from where the row is going, not from where it is
    HTMLElement.prototype.scrollBy = function scrollBy(
      this: HTMLElement,
      to?: ScrollToOptions | number,
    ) {
      move(this, (goals.get(this) ?? 0) + leftOf(to));
    };
    globalThis.matchMedia = ((query: string) => ({
      matches: motion.less,
      media: query,
    })) as typeof matchMedia;
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.removeAttribute('open');
    };
  });
}

/** Gives the row that matches its layout, and returns it. */
export function laidOut(selector: string): HTMLElement {
  const row = one(selector);
  scrolled.set(row, 0);
  return row;
}
