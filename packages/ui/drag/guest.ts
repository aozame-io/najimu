/** What comes from another window: the lists make room for it, and the app hears where it was let go. */
import type { Point } from './boxes';
import { whenDrawn } from './changes';
import { edgeScroll } from './edges';
import { dataOf, isKind, isPlaced, whenOutside } from './native';
import { attribute, isList, isPlace, itemsOf } from './page';
import { makeRoom, markLine, type Room } from './show';
import { gapIn } from './spot';
import type { DragTransfer, Shared, Target } from './types';

/** How long the app has to draw it before the room is taken away, in ms. */
const DRAWN_WITHIN = 120;

/** `isOwn` tells whether what is dragged now is from this area. Returns what stops it. */
export function takeGuests(
  { root, options, allows, duration }: Shared,
  isOwn: () => boolean,
): () => void {
  let room: Room | undefined;
  let marked: HTMLElement[] = [];
  let target: Target | undefined;
  let point: Point | undefined;
  let under: Element | null = null;

  const unmark = (): void => {
    marked.forEach((el) => {
      delete el.dataset['dragOver'];
      delete el.dataset['dragLine'];
    });
    marked = [];
  };
  const clear = (): void => {
    scroll.stop();
    unmark();
    room?.remove();
    room = undefined;
    target = undefined;
    point = undefined;
    delete root.dataset['dragGuest'];
  };
  /** The room for something that nobody here has seen: a plain box, which the CSS gives its size. */
  const roomFor = (): Room => {
    const guest = document.createElement('div');
    // Not `data-drag-…`: a room has none of those
    guest.dataset['guest'] = '';
    return makeRoom(root, guest, duration);
  };
  const inList = (list: HTMLElement, at: Point): Target => {
    const items = itemsOf(list);
    const isLine = options().look === 'line';
    const gap = gapIn(list, items, at, !isLine);
    if (gap === undefined) return target ?? { list, index: items.length };
    if (isLine) {
      markLine(list, gap);
      if (gap.beside instanceof HTMLElement) marked.push(gap.beside);
    } else {
      room ??= roomFor();
      room.put(list, items, gap.index);
    }
    return { list, index: gap.index };
  };
  const find = (at: Point): Target | undefined => {
    // oxlint-disable-next-line no-restricted-syntax -- walks outward, and stops at the first that takes it
    for (let el = under; el !== null && root.contains(el); el = el.parentElement) {
      if (!(el instanceof HTMLElement) || !allows([], el)) continue;
      if (isList(el)) return inList(el, at);
      if (!isPlace(el)) continue;
      const box = el.getBoundingClientRect();
      const x = Math.round(at.x - box.left - el.clientLeft + el.scrollLeft);
      const y = Math.round(at.y - box.top - el.clientTop + el.scrollTop);
      return { place: el, at: { x, y } };
    }
    return undefined;
  };
  const update = (): void => {
    if (point === undefined) return;
    unmark();
    target = find(point);
    if (target === undefined || 'place' in target) {
      room?.remove();
      room = undefined;
    }
    if (target === undefined) return;
    const el = 'list' in target ? target.list : target.place;
    el.dataset['dragOver'] = '';
    marked.push(el);
    scroll.at(point, el);
  };
  const scroll = edgeScroll(update);

  const transferOf = (e: DragEvent): DragTransfer | undefined => {
    const { transfer } = options();
    const isTaken = transfer?.onReceive !== undefined && isKind(e, transfer);
    return isTaken && !e.defaultPrevented && !isOwn() ? transfer : undefined;
  };
  /**
   * Of `dragenter` too: over a new element some browsers ask with that alone, and send no `dragover`
   * to a pointer that rests from there on. What is let go then would be lost.
   */
  const over = (e: DragEvent): void => {
    if (transferOf(e) === undefined || !isPlaced(e)) return;
    const isSame = point?.x === e.clientX && point.y === e.clientY;
    root.dataset['dragGuest'] = '';
    if (!isSame) {
      // The room takes no pointer: what is below it is the list
      under = e.target instanceof Element ? e.target : null;
      point = { x: e.clientX, y: e.clientY };
      update();
    }
    if (target === undefined) return;
    e.preventDefault();
    if (e.dataTransfer !== null) e.dataTransfer.dropEffect = 'move';
  };
  const drop = (e: DragEvent): void => {
    const transfer = transferOf(e);
    if (transfer === undefined || target === undefined) return;
    e.preventDefault();
    const data = dataOf(e, transfer);
    const to = target;
    const made = room;
    // It stays until the app has drawn what came, else the list would jump
    room = undefined;
    clear();
    if (made !== undefined)
      whenDrawn(root, DRAWN_WITHIN, () => {
        made.remove();
        return true;
      });
    transfer.onReceive?.(
      'list' in to
        ? { data, to: { list: attribute(to.list, 'drag-list'), index: to.index } }
        : { data, onto: attribute(to.place, 'drop-place'), at: to.at },
    );
  };
  const stopWatch = whenOutside(root, clear);
  root.addEventListener('dragenter', over);
  root.addEventListener('dragover', over);
  root.addEventListener('drop', drop);
  return () => {
    clear();
    root.removeEventListener('dragenter', over);
    root.removeEventListener('dragover', over);
    stopWatch();
    root.removeEventListener('drop', drop);
  };
}
