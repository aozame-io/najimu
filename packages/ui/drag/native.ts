/**
 * The drag and drop of the browser, which reaches other windows. Only the mouse uses it: with a finger
 * it differs from one device to the next, and it can neither make room nor scroll there.
 */
import type { Point } from './boxes';
import type { Follow } from './follow';
import type { DragTransfer } from './types';

/** Browsers tell the kinds in small letters, however they were given. */
const kindOf = ({ type }: DragTransfer): string => type.toLowerCase();

/** Whether the browser can start a drag there: Firefox starts none on a button. */
export const canStartOn = (target: EventTarget | null): boolean =>
  target instanceof Element && target.closest('button, summary, input') === null;

/** Whether what is over the window now is of this kind. What it says can be read only when let go. */
export const isKind = (e: DragEvent, transfer: DragTransfer): boolean =>
  e.dataTransfer?.types.includes(kindOf(transfer)) === true;

/** Gives the drag its data. No plain text: other apps would take it for something to write. */
export function load({ dataTransfer }: DragEvent, transfer: DragTransfer, ids: string[]): void {
  if (dataTransfer === null) return;
  dataTransfer.effectAllowed = 'move';
  dataTransfer.setData(kindOf(transfer), transfer.data(ids));
}
export const dataOf = (e: DragEvent, transfer: DragTransfer): string =>
  e.dataTransfer?.getData(kindOf(transfer)) ?? '';

/** The first `dragenter` of a drag in WebKit does not know where it is, and says 0, 0. */
export const isPlaced = ({ type, clientX, clientY }: DragEvent): boolean =>
  type !== 'dragenter' || clientX !== 0 || clientY !== 0;

/** A drag of the browser can leave the window and come back, and asks before it is let go. */
export type FollowNative = Follow & {
  leave: () => void;
  /** Whether something takes what is let go now. */
  takes: () => boolean;
};

/**
 * Calls `gone` when a drag has left `root` for another part of the page, or the window. The browser
 * tells what was entered before it tells what was left: when that is the same, nothing was entered.
 * Returns what stops it.
 */
export function whenOutside(root: Document | HTMLElement, gone: () => void): () => void {
  let entered: EventTarget | null = null;
  const enter = (e: DragEvent): void => {
    entered = e.target;
    if (!(entered instanceof Node) || !root.contains(entered)) gone();
  };
  const leave = (e: DragEvent): void => {
    if (e.target === entered) gone();
  };
  document.addEventListener('dragenter', enter, true);
  document.addEventListener('dragleave', leave, true);
  return () => {
    document.removeEventListener('dragenter', enter, true);
    document.removeEventListener('dragleave', leave, true);
  };
}

/**
 * Follows a drag of the browser that began in this window. It is let go only with its `dragend`, not
 * already with the `drop`: an element that the app takes away before gets no `dragend`. `ended` is
 * called with that event, unless it was let go here.
 */
export function followNative(on: FollowNative, ended: (e: DragEvent) => void): () => void {
  let dropped: Point | undefined;
  let last: Point | undefined;
  const left = (): void => {
    if (last === undefined) return;
    last = undefined;
    on.leave();
  };
  const stopWatch = whenOutside(document, left);
  const over = (e: DragEvent): void => {
    if (!isPlaced(e)) return;
    // Something else on the page takes it, such as another area
    if (e.defaultPrevented) {
      left();
      return;
    }
    // The browser goes on telling where a pointer is that rests
    if (last?.x !== e.clientX || last.y !== e.clientY) {
      last = { x: e.clientX, y: e.clientY };
      on.move(last);
    }
    // Everywhere in the window, so that it does not go back when it is let go beside a list
    if (!on.takes()) return;
    e.preventDefault();
    if (e.dataTransfer !== null) e.dataTransfer.dropEffect = 'move';
  };
  const drop = (e: DragEvent): void => {
    if (e.defaultPrevented) return;
    e.preventDefault();
    dropped = { x: e.clientX, y: e.clientY };
  };
  const end = (e: DragEvent): void => {
    if (dropped !== undefined) on.drop(dropped);
    stop();
    if (dropped === undefined) ended(e);
  };
  /** The pointer is back without a `dragend`: the app has taken the element away. */
  const lost = (e: PointerEvent): void => {
    if (e.buttons === 0) stop();
  };
  function stop(): void {
    stopWatch();
    document.removeEventListener('dragenter', over);
    document.removeEventListener('dragover', over);
    document.removeEventListener('drop', drop);
    document.removeEventListener('dragend', end);
    removeEventListener('pointermove', lost);
    on.stop();
  }
  // Asked with either: see guest.ts
  document.addEventListener('dragenter', over);
  document.addEventListener('dragover', over);
  document.addEventListener('drop', drop);
  document.addEventListener('dragend', end);
  addEventListener('pointermove', lost);
  return stop;
}
