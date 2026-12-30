import { fillState, focused, hasState, setState } from './states';

/** Where the focus was before each popover, and what is open that closes by itself: the last one is on top. */
const before = new WeakMap<Element, HTMLElement>();
let shown: HTMLElement[] = [];

function tell(el: HTMLElement, name: string, isOpen: boolean): void {
  const [oldState, newState] = isOpen ? ['closed', 'open'] : ['open', 'closed'];
  el.dispatchEvent(Object.assign(new Event(name), { oldState, newState }));
}
const isManual = (el: Element): boolean => el.getAttribute('popover') === 'manual';
const openerOf = (el: Element): Element | null =>
  el.id === '' ? null : document.querySelector(`[commandfor="${el.id}"]`);
/** The popover is around it, or around the button that opened it. */
const isAround = (popover: Element, el: Element): boolean =>
  popover.contains(el) || openerOf(popover)?.contains(el) === true;

function hide(el: HTMLElement): void {
  if (!hasState(el, ':popover-open')) return;
  tell(el, 'beforetoggle', false);
  setState(el, ':popover-open', false);
  shown = shown.filter((one) => one !== el);
  const at = focused();
  if (at === undefined || at === document.body || el.contains(at)) before.get(el)?.focus();
  before.delete(el);
  setTimeout(() => tell(el, 'toggle', false));
}
/** Closes those that close by themselves, but not those `el` is in. */
const hideOthers = (el: Element): void => {
  shown
    .filter((one) => !isAround(one, openerOf(el) ?? el) && !isAround(one, el))
    .toReversed()
    .forEach(hide);
};
function show(el: HTMLElement): void {
  if (hasState(el, ':popover-open') || !el.isConnected) return;
  tell(el, 'beforetoggle', true);
  const from = focused();
  if (!isManual(el)) {
    hideOthers(el);
    shown.push(el);
    if (from !== undefined) before.set(el, from);
  }
  setState(el, ':popover-open', true);
  el.querySelector<HTMLElement>('[autofocus]')?.focus();
  setTimeout(() => tell(el, 'toggle', true));
}

/** Whether a popover here can be shown, and says that it is. */
function isThere(): boolean {
  const el = document.createElement('div');
  el.setAttribute('popover', 'manual');
  document.body.append(el);
  try {
    el.showPopover();
    return el.matches(':popover-open') && document.querySelector(':popover-open') === el;
  } catch {
    return false;
  } finally {
    el.remove();
  }
}

export function fillPopovers(): void {
  if (isThere()) return;
  fillState(':popover-open');
  Object.assign(HTMLElement.prototype, {
    showPopover(this: HTMLElement) {
      show(this);
    },
    hidePopover(this: HTMLElement) {
      hide(this);
    },
    togglePopover(this: HTMLElement) {
      if (hasState(this, ':popover-open')) hide(this);
      else show(this);
      return hasState(this, ':popover-open');
    },
  });
  // `getByRole` finds only what is shown. jsdom hides each popover, as it never knows of an open one
  const style = document.createElement('style');
  style.textContent =
    '[popover]:not([data-test-popover-open]) { display: none } [data-test-popover-open] { display: block }';
  document.head.append(style);
  document.addEventListener('mousedown', ({ target }) => {
    if (target instanceof Element) hideOthers(target);
  });
  document.addEventListener('keydown', (e) => {
    const top = shown.findLast((one) => one.isConnected);
    if (e.key !== 'Escape' || e.defaultPrevented || top === undefined) return;
    // The dialog around it stays open
    e.preventDefault();
    hide(top);
  });
}
