/** Puts a popup beside what it belongs to, where there is room, and keeps it there. */
import '../../shared/motion.module.css';

/** `popover`, which the types of the frameworks do not agree on. */
export const AUTO: Record<string, string> = { popover: 'auto' };
export const MANUAL: Record<string, string> = { popover: 'manual' };

/**
 * For the button that opens and closes a `popover`. The mark is for the CSS (../../shared/motion.module.css):
 * Safari only goes on into the panel with Tab where the press was on the button itself, and not on an icon or
 * the words in it. Words beside an icon need an element of their own: CSS cannot do it for them.
 */
export const toggles = (id: string): Record<string, string> => ({
  command: 'toggle-popover',
  commandfor: id,
  'data-toggles': '',
});

const GAP = 6;
const px = (n: number): string => `${String(Math.round(n))}px`;

export type Side = 'above' | 'below';

/**
 * Where a popup of a size goes in a window: on the wanted side if it fits, else on the other. One that
 * fits on neither side lies over its anchor, as all of it has to be in reach.
 */
export function placeFor(
  anchor: Pick<DOMRect, 'bottom' | 'left' | 'right' | 'top' | 'width'>,
  popup: { width: number; height: number },
  { side, align }: { side: Side; align: 'start' | 'center' | 'end' },
  { width, height }: { width: number; height: number },
): { left: number; top: number } {
  const below = anchor.bottom + GAP;
  const above = anchor.top - GAP - popup.height;
  const fitsBelow = below + popup.height <= height;
  const lowest = fitsBelow ? below : height - popup.height - GAP;
  const isBelow = side === 'below' ? fitsBelow || above < 0 : above < 0 && fitsBelow;
  const left = {
    start: anchor.left,
    center: anchor.left + (anchor.width - popup.width) / 2,
    end: anchor.right - popup.width,
  }[align];
  return {
    left: Math.max(GAP, Math.min(left, width - popup.width - GAP)),
    top: Math.max(GAP, isBelow ? lowest : above),
  };
}

/** The height that is free on the roomier side of an anchor. */
const roomBeside = ({ top, bottom }: DOMRect): number =>
  Math.floor(Math.max(top, innerHeight - bottom) - 2 * GAP);

/**
 * Keeps an open popup beside its anchor while the page scrolls and while the popup grows. One that
 * `shrinks` never lies over its anchor: it gets lower instead. Returns what lets it go.
 */
export function holdBeside(
  popup: HTMLElement,
  anchor: Element,
  where: { side: Side; align: 'start' | 'center' | 'end'; shrinks?: boolean },
): () => void {
  const place = (): void => {
    const isRtl = getComputedStyle(anchor).direction === 'rtl';
    const align = isRtl
      ? ({ start: 'end', center: 'center', end: 'start' } as const)[where.align]
      : where.align;
    const at = anchor.getBoundingClientRect();
    if (where.shrinks === true) popup.style.maxHeight = px(roomBeside(at));
    const size = { width: popup.offsetWidth, height: popup.offsetHeight };
    const { left, top } = placeFor(
      at,
      size,
      { side: where.side, align },
      { width: document.documentElement.clientWidth, height: innerHeight },
    );
    popup.style.left = px(left);
    popup.style.top = px(top);
  };
  place();
  addEventListener('scroll', place, true);
  addEventListener('resize', place);
  const grows = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(place);
  grows?.observe(popup);
  return () => {
    grows?.disconnect();
    removeEventListener('scroll', place, true);
    removeEventListener('resize', place);
  };
}

/** Closes the `popover` with this `id`. The browser gives the focus back to its button. */
export function closePopover(id: string): void {
  const panel = document.querySelector(`#${CSS.escape(id)}`);
  if (panel instanceof HTMLElement) panel.hidePopover();
}

/** Keeps a `popover` beside the element before it while it is open. Returns what lets it go. */
export function holdPopover(
  panel: HTMLElement,
  align: 'start' | 'center' | 'end',
  onToggle?: (isOpen: boolean) => void,
): () => void {
  let letGo: (() => void) | undefined;
  const toggled = (): void => {
    letGo?.();
    const anchor = panel.previousElementSibling;
    const isOpen = panel.matches(':popover-open') && anchor !== null;
    letGo = isOpen ? holdBeside(panel, anchor, { side: 'below', align }) : undefined;
    onToggle?.(isOpen);
  };
  /**
   * A press in a frame, such as a preview, is an event of its page and not of this one: the browser leaves
   * the panel open. Here only the window loses the focus, as it also does to a dialog that picks a file.
   */
  const blurred = (): void => {
    setTimeout(() => {
      const { activeElement: now } = document;
      if (now?.tagName === 'IFRAME' && !panel.contains(now) && panel.matches(':popover-open'))
        panel.hidePopover();
    });
  };
  addEventListener('blur', blurred);
  panel.addEventListener('toggle', toggled);
  // The browser opens it without a script, so also before this one listens: a quick press, a slow page
  if (panel.matches(':popover-open')) toggled();
  return () => {
    removeEventListener('blur', blurred);
    panel.removeEventListener('toggle', toggled);
    letGo?.();
  };
}

/**
 * Shows the list of a field below it, at least as wide, with the item at the keys in sight. The field
 * stays in sight too, as it is typed in.
 */
export function showBeside(popup: HTMLElement | null, field: HTMLElement | null) {
  if (popup === null || field === null) return undefined;
  popup.showPopover();
  popup.style.minWidth = px(field.offsetWidth);
  const letGo = holdBeside(popup, field, { side: 'below', align: 'start', shrinks: true });
  popup.querySelector('[data-active]')?.scrollIntoView({ block: 'nearest' });
  return () => {
    letGo();
    if (popup.isConnected) popup.hidePopover();
  };
}

/** For `onMouseDown`: pressing something of a field leaves the focus where the words are typed. */
export const keepFocus = (e: { preventDefault: () => void }): void => e.preventDefault();
