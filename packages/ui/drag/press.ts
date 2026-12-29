/** What begins a drag in an area: the mouse, a finger that rests, or the drag and drop of the browser. */
import { carry } from './carry';
import { afterHold, type Press } from './follow';
import { canStartOn, followNative, load } from './native';
import { takenAt } from './page';
import type { Shared } from './types';

/** Lets the browser drag an element. Returns what puts back what the app says of it. */
const arm = (el: HTMLElement): (() => void) => {
  const before = el.getAttribute('draggable');
  el.draggable = true;
  return () => {
    if (before === null) el.removeAttribute('draggable');
    else el.setAttribute('draggable', before);
  };
};

export type Presses = {
  /** Whether a drag of the browser goes on that began here. */
  isNative: () => boolean;
  stop: () => void;
};

/** `leadOf` tells which item goes when one is taken. */
export function takePresses(shared: Shared, leadOf: (item: HTMLElement) => HTMLElement): Presses {
  const { root, options, idsWith } = shared;
  let end: (() => void) | undefined;
  /** Whether a finger moves an item now, and scrolls nothing. */
  let isHeldByFinger = false;
  /** What the mouse went down on, for a drag of the browser, and whether that goes on now. */
  let armed: { item: HTMLElement; press: Press; disarm: () => void } | undefined;
  let isOwn = false;
  const onDown = (e: PointerEvent): void => {
    const taken = e.button === 0 ? takenAt(root, e.target) : undefined;
    if (taken === undefined) return;
    end?.();
    armed?.disarm();
    armed = undefined;
    const isSmall = taken.byHandle && taken.byLarge !== true;
    const item = leadOf(taken.item);
    const press = { x: e.clientX, y: e.clientY, id: e.pointerId };
    const isTouch = e.pointerType === 'touch';
    if (!isTouch && options().transfer !== undefined && canStartOn(e.target)) {
      armed = { item, press, disarm: arm(item) };
      return;
    }
    const start = (lifted: boolean): void => {
      isHeldByFinger = isTouch;
      end = carry(shared, item, press, lifted, () => {
        isHeldByFinger = false;
        end = undefined;
      });
    };
    if (!isTouch || isSmall) start(false);
    else end = afterHold(press, () => start(true));
  };
  /** The browser starts the drag itself, and only from an element that says it can be dragged. */
  const onStart = (e: DragEvent): void => {
    const { transfer } = options();
    if (armed === undefined || e.target !== armed.item || transfer === undefined) return;
    const { item, press, disarm } = armed;
    armed = undefined;
    const ids = idsWith(item);
    load(e, transfer, ids);
    isOwn = true;
    const ended = (event: DragEvent): void => options().transfer?.onEnd?.(event, ids);
    const over = (): void => {
      isOwn = false;
      end = undefined;
      disarm();
    };
    end = carry(shared, item, press, false, over, (on) => followNative(on, ended));
  };
  const keep = (e: Event): void => {
    if (isHeldByFinger && e.cancelable) e.preventDefault();
  };
  root.addEventListener('pointerdown', onDown);
  root.addEventListener('dragstart', onStart);
  // Listened to before the finger is down: Safari asks no listener that comes later
  root.addEventListener('touchmove', keep, { passive: false });
  root.addEventListener('contextmenu', keep);
  return {
    isNative: () => isOwn,
    stop: () => {
      end?.();
      armed?.disarm();
      root.removeEventListener('pointerdown', onDown);
      root.removeEventListener('dragstart', onStart);
      root.removeEventListener('touchmove', keep);
      root.removeEventListener('contextmenu', keep);
    },
  };
}
