/** The parts at the sides of an `AppLayout`: open or closed, how wide, and where the focus goes. */
import { useEffect, useLayoutEffect, useRef, useState } from '#jsx';

import { recall, remember } from '../lib/remembered';
import {
  holdSideWidth,
  widthWithin,
  type Side,
  type SideSize,
  type WidthLimits,
} from './sideWidth';

/** Up to this width the sides are in a `Drawer`. The same number as in appLayout.module.css. */
const NARROW = '(width <= 760px)';
const isNarrow = (): boolean => typeof matchMedia === 'function' && matchMedia(NARROW).matches;

const dialogOf = (id: string): HTMLDialogElement | undefined => {
  const el = document.querySelector(`#${CSS.escape(id)}`);
  return el instanceof HTMLDialogElement ? el : undefined;
};

/** Where the browser keeps how a side was left. What the app keeps itself is left to the app. */
export type SideMemory = {
  /** What the app calls the memory. Without it nothing is kept. */
  name: string | undefined;
  side: 'nav' | 'aside';
  /** In a narrow window, open means a drawer over the page there, which is not how it was left. */
  isDrawer?: boolean;
};

/**
 * A side that a button opens and closes. Kept here where the app does not keep it. When it closes
 * with the focus in it, the focus goes to its button and not to nowhere.
 */
export function useSide<T extends HTMLElement>(
  given: boolean | undefined,
  initial: boolean,
  tell?: (isOpen: boolean) => void,
  /** Closed, it is still there to be used, as a narrow row of icons: the focus stays in it. */
  staysUsable = false,
  memory?: SideMemory,
) {
  const [isOwnOpen, setIsOwnOpen] = useState(initial);
  const isOpen = given ?? isOwnOpen;
  const { name, side, isDrawer = false } = memory ?? {};
  const isKept = given === undefined && side !== undefined;
  // After what the server drew, and before the page is painted
  useLayoutEffect(() => {
    if (!isKept || (isDrawer && isNarrow())) return;
    const was = recall(name, `${side}-open`);
    if (typeof was === 'boolean') setIsOwnOpen(was);
  }, [name, side, isKept, isDrawer]);
  const partRef = useRef<T>(null);
  const buttonRef = useRef<HTMLSpanElement>(null);
  const isInsideRef = useRef(false);
  useEffect(() => {
    const onFocus = (e: FocusEvent): void => {
      isInsideRef.current =
        e.target instanceof Node && partRef.current?.contains(e.target) === true;
    };
    document.addEventListener('focusin', onFocus);
    return () => document.removeEventListener('focusin', onFocus);
  }, []);
  useEffect(() => {
    if (isOpen || staysUsable || !isInsideRef.current) return;
    isInsideRef.current = false;
    buttonRef.current?.querySelector('button')?.focus();
  }, [isOpen, staysUsable]);
  const setOpen = (next: boolean): void => {
    setIsOwnOpen(next);
    if (isKept && !(isDrawer && isNarrow())) remember(name, `${side}-open`, next);
    tell?.(next);
  };
  return { isOpen, setOpen, partRef, buttonRef };
}

/** A `Drawer` that holds a side in a narrow window is closed when the window gets wide. */
export function useDrawerClosedWhenWide(id: string | undefined): void {
  useEffect(() => {
    if (id === undefined || typeof matchMedia !== 'function') return undefined;
    const query = matchMedia(NARROW);
    const onChange = (): void => {
      if (!query.matches) dialogOf(id)?.close();
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, [id]);
}

/**
 * In a narrow window the side is a `Drawer`, and open and closed mean the drawer: the app opens it
 * the same way in both. Only not when the page comes up: nothing lies over a page that was just
 * loaded.
 */
export function useSideDrawer(id: string, isOpen: boolean, setOpen: (isOpen: boolean) => void) {
  const wasOpenRef = useRef(isOpen);
  const setRef = useRef(setOpen);
  useEffect(() => {
    setRef.current = setOpen;
  });
  useEffect(() => {
    if (wasOpenRef.current === isOpen) return;
    wasOpenRef.current = isOpen;
    const dialog = dialogOf(id);
    if (dialog === undefined || !isNarrow()) return;
    if (isOpen && !dialog.open) dialog.showModal();
    else if (!isOpen && dialog.open) dialog.close();
  }, [id, isOpen]);
  useEffect(() => {
    const dialog = dialogOf(id);
    if (dialog === undefined) return undefined;
    const onClose = (): void => {
      if (isNarrow()) setRef.current(false);
    };
    dialog.addEventListener('close', onClose);
    return () => dialog.removeEventListener('close', onClose);
  }, [id]);
  useDrawerClosedWhenWide(id);
}

export type SideShape = { side: Side; limits: WidthLimits; width: number };
/** The part beside the content, and the pages: where they are, and how wide they are and may get. */
export const ASIDE: SideShape = { side: 'end', limits: { min: 240, max: 640 }, width: 320 };
export const PAGES: SideShape = { side: 'start', limits: { min: 180, max: 480 }, width: 220 };

/**
 * The width of a side, kept here where the app does not keep it, and the handle that changes it. With
 * `fold` the handle also closes the side and opens it again: closed, it stays at the edge of the window.
 */
export function useSideWidth(
  shape: SideShape,
  given: number | undefined,
  initial: number | undefined,
  tell: ((width: number) => void) | undefined,
  isResizable: boolean,
  fold?: { isOpen: boolean; setOpen: (isOpen: boolean) => void },
  memory?: SideMemory,
) {
  const [ownWidth, setOwnWidth] = useState(initial ?? shape.width);
  const { name, side } = memory ?? {};
  const isKept = given === undefined && isResizable && side !== undefined;
  useLayoutEffect(() => {
    const was = isKept ? recall(name, `${side}-width`) : undefined;
    if (typeof was === 'number' && Number.isFinite(was)) setOwnWidth(was);
  }, [name, side, isKept]);
  const width = widthWithin(given ?? ownWidth, shape.limits);
  const handleRef = useRef<HTMLDivElement>(null);
  // The listeners stay; they read what is drawn last
  const sizeRef = useRef<SideSize & { tell: (width: number) => void }>(undefined);
  /** How wide it was when it was taken hold of. Dragged shut, it opens like that again. */
  const heldRef = useRef<number>(undefined);
  // At once: the next key may come before an effect would run
  useLayoutEffect(() => {
    // Moves come faster than they are drawn: each goes on from what the last one told
    let toldWidth = width;
    let isToldOpen = fold?.isOpen;
    const setWidth = (next: number): void => {
      if (next === toldWidth) return;
      toldWidth = next;
      setOwnWidth(next);
      if (isKept) remember(name, `${side}-width`, next);
      tell?.(next);
    };
    const size = {
      ...shape.limits,
      closes: fold !== undefined,
      side: shape.side,
      width: fold?.isOpen === false ? 0 : width,
      whole: width,
      tell: (next: number): void => {
        setWidth(next === 0 ? (heldRef.current ?? toldWidth) : next);
        size.width = next;
        size.whole = toldWidth;
        if (fold === undefined || isToldOpen === next > 0) return;
        isToldOpen = next > 0;
        fold.setOpen(isToldOpen);
      },
    };
    sizeRef.current = size;
  });
  useEffect(() => {
    const handle = handleRef.current;
    if (handle === null) return undefined;
    const hold = (): void => {
      const { width: now = 0 } = sizeRef.current ?? {};
      heldRef.current = now === 0 ? undefined : now;
    };
    const letGo = (): void => {
      heldRef.current = undefined;
    };
    handle.addEventListener('pointerdown', hold);
    handle.addEventListener('pointerup', letGo);
    handle.addEventListener('pointercancel', letGo);
    return () => {
      handle.removeEventListener('pointerdown', hold);
      handle.removeEventListener('pointerup', letGo);
      handle.removeEventListener('pointercancel', letGo);
    };
  }, [isResizable]);
  useEffect(() => {
    const read = (): SideSize =>
      sizeRef.current ?? { ...shape.limits, side: shape.side, width: shape.width };
    return handleRef.current === null
      ? undefined
      : holdSideWidth(handleRef.current, read, (next) => sizeRef.current?.tell(next));
  }, [isResizable, shape]);
  return { width, handleRef };
}
