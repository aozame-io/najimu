/** Which gap of a list a pointer is at, for what is dragged here and what comes from another window. */
import { farFrom, gapAt, restingBox, type Gap, type Point } from './boxes';
import { isInRows, isRtl } from './page';

const isBefore = (one: Element, other: Element | null): boolean =>
  other !== null && (one.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;

/**
 * `shown` are the items that stay in the list. Where it makes room (`hasRoom`), undefined says that
 * the pointer is over the room already.
 */
export function gapIn(
  list: HTMLElement,
  shown: HTMLElement[],
  point: Point,
  hasRoom: boolean,
): Gap | undefined {
  const room = hasRoom ? list.querySelector<HTMLElement>('[data-drag-room]') : null;
  const inRows = isInRows(list, shown);
  const box = room === null ? undefined : restingBox(room);
  if (box === undefined || !inRows) return gapAt(shown, point, { inRows, rtl: isRtl(list) });
  if (farFrom(box, point) === 0) return undefined;
  const making = {
    index: shown.filter((one) => isBefore(one, room)).length,
    width: box.right - box.left,
  };
  return gapAt(shown, point, { inRows, rtl: isRtl(list), room: making });
}
