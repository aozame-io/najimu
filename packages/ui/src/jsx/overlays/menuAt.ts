import { MENU_ACTION, menuItemForKey } from '../../shared/keys';
import { holdBeside } from './popup';

const EDGE = 6;
const within = (start: number, size: number, room: number): number =>
  Math.max(EDGE, Math.min(start, room - size - EDGE));

/** Where a menu of a size opens for a point: at it, and moved back into the window where it would leave. */
export function placeAt(
  point: { x: number; y: number },
  menu: { width: number; height: number },
  { width, height }: { width: number; height: number },
): { left: number; top: number } {
  return { left: within(point.x, menu.width, width), top: within(point.y, menu.height, height) };
}

const FIRST = '[role^="menuitem"]:not(:disabled)';
const CONTROL =
  ':is(a[href], button, input, select, textarea, summary, [tabindex="0"]):not(:disabled)';
/** What does nothing with the arrows by itself. */
const PLAIN = `:is(a[href], button, summary):not([role], :disabled), ${FIRST}`;

/** In a panel the arrows also go through the buttons around its menu, but not out of a field. */
function plainForKey(popup: HTMLElement, { key, altKey, ctrlKey, metaKey }: KeyboardEvent) {
  const by = { ArrowDown: 1, ArrowUp: -1 }[key];
  if (by === undefined || altKey || ctrlKey || metaKey) return undefined;
  const all = [...popup.querySelectorAll<HTMLElement>(PLAIN)].filter(
    (el) => el.closest('[popover]') === popup,
  );
  const at = all.findIndex((el) => el.matches(':focus'));
  return at === -1 ? undefined : all[(at + by + all.length) % all.length];
}

/**
 * What an open menu does in a `popover="manual"`: the keys move in it, and an action closes it, as do
 * Escape, Tab, another window and a press elsewhere, but for one on its own `button`. In a panel, which
 * `isPanel`, Tab goes through what is in it, and closes it where it leaves. Returns what takes the
 * listeners away.
 */
function holdKeys(
  popup: HTMLElement,
  close: () => void,
  { button, isPanel = false }: { button?: Element; isPanel?: boolean } = {},
): () => void {
  const moveFor = (e: KeyboardEvent): HTMLElement | undefined => {
    const isItem = e.target instanceof Element && e.target.closest('[role="menu"]') !== null;
    return (
      (isPanel ? plainForKey(popup, e) : undefined) ??
      (isPanel && !isItem ? undefined : menuItemForKey(popup, e))
    );
  };
  const onKey = (e: KeyboardEvent): void => {
    if (e.key === 'Tab') {
      if (!isPanel) close(); // and on from where the focus was
      return;
    }
    const next = e.key === 'Escape' ? undefined : moveFor(e);
    if (e.key !== 'Escape' && next === undefined) return;
    // Only the menu, not also the dialog it is in
    e.preventDefault();
    e.stopPropagation();
    if (next === undefined) close();
    else next.focus();
  };
  const onClick = (e: MouseEvent): void => {
    if (e.target instanceof Element && e.target.closest(MENU_ACTION) !== null) close();
  };
  const onPress = ({ target }: Event): void => {
    const isOwn = target instanceof Node && (popup.contains(target) || button?.contains(target));
    if (isOwn !== true) close();
  };
  const onLeave = (): void => {
    setTimeout(() => {
      const { activeElement: now } = document;
      if (now !== null && now !== document.body && !popup.contains(now)) close();
    });
  };
  // A button that was pressed and is off now has let go of the focus: no key comes to the panel then
  const onLost = (e: KeyboardEvent): void => {
    if (e.key === 'Escape' && document.activeElement === document.body) onKey(e);
  };
  popup.addEventListener('keydown', onKey);
  popup.addEventListener('click', onClick);
  if (isPanel) {
    popup.addEventListener('focusout', onLeave);
    document.addEventListener('keydown', onLost);
  }
  document.addEventListener('pointerdown', onPress, true);
  addEventListener('blur', close);
  return () => {
    popup.removeEventListener('keydown', onKey);
    popup.removeEventListener('click', onClick);
    popup.removeEventListener('focusout', onLeave);
    document.removeEventListener('keydown', onLost);
    document.removeEventListener('pointerdown', onPress, true);
    removeEventListener('blur', close);
  };
}

/**
 * Opens the menu in `popup` under a button that many menus share, or the panel, which `isPanel`. Returns what
 * closes it.
 */
export function openMenuUnder(
  popup: HTMLElement,
  button: HTMLElement,
  {
    isPanel,
    from = button,
    onClose,
  }: {
    isPanel: boolean;
    /** What gets the focus back. */
    from?: HTMLElement | undefined;
    /** Told once it is closed. */
    onClose: () => void;
  },
): () => void {
  let isOpen = true;
  const close = (): void => {
    if (!isOpen) return;
    isOpen = false;
    letGo();
    stop();
    // While the button still says that it is open: the row may hide it then
    const { activeElement: now } = document;
    if (popup.contains(now) || (isPanel && now === document.body))
      (from.isConnected ? from : button).focus();
    popup.hidePopover();
    button.setAttribute('aria-expanded', 'false');
    // The action may still have to be told: React does so last, and only what is on the page
    setTimeout(onClose);
  };
  // First: a row that the pointer is not on shows its button then, and the popup has a place
  button.setAttribute('aria-expanded', 'true');
  popup.showPopover();
  const letGo = holdBeside(popup, button, { side: 'below', align: 'end' });
  const stop = holdKeys(popup, close, { button, isPanel });
  const first = popup.querySelector<HTMLElement>(isPanel ? CONTROL : FIRST);
  if (first !== null) first.focus();
  else if (popup.firstElementChild instanceof HTMLElement) popup.firstElementChild.focus();
  return close;
}

/**
 * Opens the popup at the end of `area` where the context menu is asked for in it: a right click, a
 * long press, Shift+F10 or the menu key. The keys of a menu move in it, and an action closes it, as
 * do Escape, Tab and a press elsewhere. Returns what takes the listeners away.
 *
 * The popup is a `popover="manual"`, closed from here: a Mac asks for the menu when the button goes
 * down, and the browser would close an `auto` one again when the same button comes up.
 */
export function holdContextMenu(area: HTMLElement): () => void {
  const popup = area.querySelector<HTMLElement>(':scope > [popover]:last-child');
  if (popup === null) return () => undefined;
  let isOpen = false;
  /** What had the focus, which gets it back. */
  let from: Element | null = null;
  const close = (): void => {
    if (!isOpen) return;
    isOpen = false;
    const hadFocus = popup.contains(document.activeElement);
    popup.hidePopover();
    if (hadFocus && from instanceof HTMLElement) from.focus();
  };
  const onAsk = (e: MouseEvent): void => {
    // In the menu itself, the browser's own
    if (e.target instanceof Node && popup.contains(e.target)) return;
    e.preventDefault();
    close();
    from = document.activeElement;
    popup.showPopover();
    isOpen = true;
    // The keyboard says no point: the menu opens at what has the focus
    const box = e.target instanceof Element ? e.target.getBoundingClientRect() : undefined;
    const isByKey = e.button !== 2 && e.clientX === 0 && e.clientY === 0;
    const point =
      isByKey && box !== undefined
        ? { x: box.left, y: box.bottom }
        : { x: e.clientX, y: e.clientY };
    const { left, top } = placeAt(
      point,
      { width: popup.offsetWidth, height: popup.offsetHeight },
      { width: document.documentElement.clientWidth, height: innerHeight },
    );
    popup.style.left = `${String(Math.round(left))}px`;
    popup.style.top = `${String(Math.round(top))}px`;
    popup.querySelector<HTMLElement>(FIRST)?.focus();
  };
  area.addEventListener('contextmenu', onAsk);
  const letGo = holdKeys(popup, close);
  // What is under the menu moves away from it
  addEventListener('scroll', close, true);
  addEventListener('resize', close);
  return () => {
    area.removeEventListener('contextmenu', onAsk);
    letGo();
    removeEventListener('scroll', close, true);
    removeEventListener('resize', close);
    close();
  };
}
