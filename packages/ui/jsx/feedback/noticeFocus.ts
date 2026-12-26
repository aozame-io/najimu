/** Where the focus was before it came into a notice. It goes back there when the notice is closed. */
const origins = new WeakMap<Element, HTMLElement>();

const noticeOf = (el: Element): Element | null => el.closest('[data-notice]');

/** For the `onFocusCapture` of a notice. From another notice, it is where that one had it from. */
export function rememberOrigin(e: { currentTarget: unknown; relatedTarget: unknown }): void {
  const { currentTarget: notice, relatedTarget: from } = e;
  if (!(notice instanceof Element) || !(from instanceof HTMLElement)) return;
  const other = noticeOf(from);
  if (other === notice) return;
  const origin = other === null ? from : origins.get(other);
  if (origin !== undefined) origins.set(notice, origin);
}

/** From a button in a notice, before it goes away with it. Else the focus would fall to the top of the page. */
export function giveFocusBack(button: unknown): void {
  if (!(button instanceof Element) || button !== document.activeElement) return;
  const notice = noticeOf(button);
  if (notice !== null) origins.get(notice)?.focus({ preventScroll: true });
}
