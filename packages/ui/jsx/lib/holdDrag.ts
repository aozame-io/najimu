/** A handle that is dragged or moved with the keys, to change one number: a share, a width. */

export type Drag = {
  /** The number as it is now. */
  now: () => number;
  /** The number for a pointer, where the handle's parent has `box`. */
  at: (point: { x: number; y: number }, box: DOMRect, isRtl: boolean) => number;
  /** The number after a key, or undefined for a key that is not the handle's. */
  key: (key: string, isRtl: boolean) => number | undefined;
  /** Gets the new number, only when it differs. */
  tell: (value: number) => void;
};

/** Lets the handle be dragged and moved with the keys. Returns what takes the listeners away. */
export function holdDrag(handle: HTMLElement, drag: Drag): () => void {
  const isRtl = (): boolean => getComputedStyle(handle).direction === 'rtl';
  let dragging: number | undefined;
  /** What this drag told last: the next move may come before that is drawn. */
  let told: number | undefined;
  const onMove = (e: PointerEvent): void => {
    const box = handle.parentElement?.getBoundingClientRect();
    if (e.pointerId !== dragging || box === undefined) return;
    const next = drag.at({ x: e.clientX, y: e.clientY }, box, isRtl());
    if (next === (told ?? drag.now())) return;
    told = next;
    drag.tell(next);
  };
  const onDown = (e: PointerEvent): void => {
    if (e.button !== 0) return;
    // Not a selection of the text beside it
    e.preventDefault();
    dragging = e.pointerId;
    told = undefined;
    handle.setPointerCapture(e.pointerId);
    // The page stays where it is, also with a handle that is higher than the window
    handle.focus({ preventScroll: true });
  };
  const onUp = (e: PointerEvent): void => {
    if (e.pointerId === dragging) dragging = undefined;
  };
  const onKey = (e: KeyboardEvent): void => {
    const next = drag.key(e.key, isRtl());
    if (next === undefined) return;
    // Not also a scroll of the page
    e.preventDefault();
    if (next !== drag.now()) drag.tell(next);
  };
  handle.addEventListener('pointerdown', onDown);
  handle.addEventListener('pointermove', onMove);
  handle.addEventListener('pointerup', onUp);
  handle.addEventListener('pointercancel', onUp);
  handle.addEventListener('keydown', onKey);
  return () => {
    handle.removeEventListener('pointerdown', onDown);
    handle.removeEventListener('pointermove', onMove);
    handle.removeEventListener('pointerup', onUp);
    handle.removeEventListener('pointercancel', onUp);
    handle.removeEventListener('keydown', onKey);
  };
}
