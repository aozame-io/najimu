/** Opens the items of a `SubMenu` beside it, for the pointer, a finger and the keys. */

/** So that the pointer can pass over an item on its way, in ms. */
const OPENS_AFTER = 150;
/** So that it can go to the open items over a corner of another one. */
const CLOSES_AFTER = 300;
const EDGE = 6;

type Box = Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>;
type Size = { width: number; height: number };

const within = (start: number, size: number, room: number): number =>
  Math.max(EDGE, Math.min(start, room - size - EDGE));

/**
 * Where the items go: beside the menu, on the side where the text ends, or on the other one. On a phone
 * neither has room: then below the item, which stays in sight.
 */
export function placeBeside(
  { item, menu }: { item: Box; menu: Box },
  popup: Size,
  window: Size,
  isRtl: boolean,
): { left: number; top: number } {
  const [after, before] = [menu.right, menu.left - popup.width];
  const wanted = isRtl ? [before, after] : [after, before];
  const left = wanted.find((x) => x >= EDGE && x + popup.width <= window.width - EDGE);
  // The first item is beside the one that opened it: the padding and the line of the box come before it
  if (left !== undefined)
    return { left, top: within(item.top - (EDGE + 1), popup.height, window.height) };
  const isAbove =
    item.bottom + popup.height > window.height - EDGE && item.top - popup.height >= EDGE;
  return {
    left: within(isRtl ? item.left - 2 * EDGE : item.left + 2 * EDGE, popup.width, window.width),
    top: within(isAbove ? item.top - popup.height : item.bottom, popup.height, window.height),
  };
}

const firstIn = (popup: Element): HTMLElement | null =>
  popup.querySelector<HTMLElement>('[role^="menuitem"]:not(:disabled)');

/** `sub` holds the item and the popup with the items. Returns what takes the listeners away. */
export function holdSubMenu(sub: HTMLElement): () => void {
  const [item, popup] = sub.children;
  const menu = sub.closest('[role="menu"]');
  if (!(item instanceof HTMLButtonElement) || !(popup instanceof HTMLElement) || menu === null)
    return () => undefined;
  let later: ReturnType<typeof setTimeout> | undefined;
  const isOpen = (): boolean => popup.matches(':popover-open');
  const place = (): void => {
    if (!isOpen()) return;
    const { left, top } = placeBeside(
      { item: item.getBoundingClientRect(), menu: menu.getBoundingClientRect() },
      { width: popup.offsetWidth, height: popup.offsetHeight },
      { width: document.documentElement.clientWidth, height: innerHeight },
      getComputedStyle(sub).direction === 'rtl',
    );
    popup.style.left = `${String(Math.round(left))}px`;
    popup.style.top = `${String(Math.round(top))}px`;
  };
  const open = (): void => {
    clearTimeout(later);
    if (isOpen() || item.disabled || !sub.isConnected) return;
    popup.showPopover();
    item.setAttribute('aria-expanded', 'true');
    place();
  };
  const close = (): void => {
    clearTimeout(later);
    item.setAttribute('aria-expanded', 'false');
    if (isOpen()) popup.hidePopover();
  };
  const goIn = (): void => {
    open();
    firstIn(popup)?.focus();
  };
  const comeBack = (): void => {
    close();
    item.focus();
  };

  const onKey = (e: KeyboardEvent): void => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const isRtl = getComputedStyle(sub).direction === 'rtl';
    const [into, back] = isRtl ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
    const isInside = e.target instanceof Node && popup.contains(e.target);
    if (!isInside && e.key === into) goIn();
    else if (isInside && (e.key === back || e.key === 'Escape')) comeBack();
    else return;
    // Only this one, not also the menu around it
    e.preventDefault();
    e.stopPropagation();
  };
  const onPress = (e: MouseEvent): void => {
    // Enter, Space or a screen reader: on to the first item. The pointer may have opened it already
    if (e.detail === 0) goIn();
    else open();
  };
  /** In the menu around: over the item it opens after a moment, over another one it closes. */
  const onOver = (e: Event): void => {
    if (!(e instanceof PointerEvent) || e.pointerType === 'touch') return;
    if (!(e.target instanceof Node)) return;
    clearTimeout(later);
    if (item.contains(e.target)) later = setTimeout(open, OPENS_AFTER);
    else if (!sub.contains(e.target) && isOpen()) later = setTimeout(close, CLOSES_AFTER);
  };
  const onLeave = (): void => {
    if (!isOpen()) clearTimeout(later);
  };
  /** Another item was gone to or pressed. Safari gives no focus to a button that is pressed. */
  const onElsewhere = (e: Event): void => {
    if (e.target instanceof Node && !sub.contains(e.target)) close();
  };
  /** The menu around it closed: what is above everything else does not go with it by itself. */
  const onToggle = (e: Event): void => {
    const around = e.target;
    if (!(around instanceof HTMLElement) || around === popup || !around.contains(sub)) return;
    if (around instanceof HTMLDetailsElement ? !around.open : !around.matches(':popover-open'))
      close();
  };
  item.addEventListener('click', onPress);
  sub.addEventListener('keydown', onKey);
  menu.addEventListener('pointerover', onOver);
  menu.addEventListener('pointerleave', onLeave);
  menu.addEventListener('focusin', onElsewhere);
  menu.addEventListener('pointerdown', onElsewhere);
  document.addEventListener('toggle', onToggle, true);
  addEventListener('scroll', place, true);
  addEventListener('resize', place);
  return () => {
    item.removeEventListener('click', onPress);
    sub.removeEventListener('keydown', onKey);
    menu.removeEventListener('pointerover', onOver);
    menu.removeEventListener('pointerleave', onLeave);
    menu.removeEventListener('focusin', onElsewhere);
    menu.removeEventListener('pointerdown', onElsewhere);
    document.removeEventListener('toggle', onToggle, true);
    removeEventListener('scroll', place, true);
    removeEventListener('resize', place);
    close();
  };
}
