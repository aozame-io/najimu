import { useEffect, useLayoutEffect, useState } from '#jsx';

/** Whether at least half of the slot is on the screen. Without a slot it is not. */
export function useOnScreen(slot: HTMLElement | undefined): boolean {
  const [seen, setSeen] = useState<{ slot: HTMLElement | undefined; is: boolean }>({
    slot,
    is: true,
  });
  useEffect(() => {
    if (slot === undefined || typeof IntersectionObserver === 'undefined') return undefined;
    const watch = new IntersectionObserver(
      (entries) => {
        const last = entries.at(-1);
        if (last === undefined) return;
        // A slot taller than the screen never shows half of itself: filling half the screen counts too
        const fills =
          last.rootBounds !== null &&
          last.intersectionRect.height >= last.rootBounds.height / 2 &&
          last.intersectionRect.width > 0;
        setSeen({ slot, is: last.intersectionRatio >= 0.5 || fills });
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    watch.observe(slot);
    return () => watch.disconnect();
  }, [slot]);
  return slot !== undefined && (seen.slot === slot ? seen.is : true);
}

const isShown = (el: Element): boolean =>
  // Not in every DOM, whatever the types say
  !('checkVisibility' in el) || el.checkVisibility();

/**
 * Gives the window the focus when going to the corner or back takes away what had it, such as the volume in
 * the small window. The page can scroll by itself, so it is not only on a press.
 */
export function useFocusInside(box: HTMLElement | null, docked: boolean): void {
  // Read before the change: afterwards nothing says where the focus was
  const wasInside = box?.contains(document.activeElement) === true;
  useLayoutEffect(() => {
    if (!wasInside) return;
    const now = document.activeElement;
    if (now === null || now === document.body || !isShown(now)) box.focus({ preventScroll: true });
    // oxlint-disable-next-line react/exhaustive-deps -- only when it moves
  }, [docked]);
}

export type Drag = { x: number; y: number };

/** Moves the box with the pointer, and says where its middle was when it is let go. */
export function dragBox(
  box: HTMLElement,
  start: { pointerId: number; clientX: number; clientY: number },
  onDrop: (middle: Drag) => void,
): void {
  const move = (event: Event): void => {
    if (!(event instanceof MouseEvent)) return;
    const { clientX, clientY } = event;
    box.style.translate = `${clientX - start.clientX}px ${clientY - start.clientY}px`;
  };
  const end = (event: Event): void => {
    box.removeEventListener('pointermove', move);
    box.removeEventListener('pointerup', end);
    box.removeEventListener('pointercancel', end);
    const at = box.getBoundingClientRect();
    box.style.removeProperty('translate');
    if (event.type === 'pointerup')
      onDrop({ x: at.left + at.width / 2, y: at.top + at.height / 2 });
  };
  box.setPointerCapture(start.pointerId);
  box.addEventListener('pointermove', move);
  box.addEventListener('pointerup', end);
  box.addEventListener('pointercancel', end);
}
