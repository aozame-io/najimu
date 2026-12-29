/** How wide a side of an `AppLayout` is: dragged at its inner edge, or moved with the keys. */
import { holdDrag } from '../lib/holdDrag';

const STEP = 16;

/** The pages are at the start of the window, the part beside the content at its end. */
export type Side = 'start' | 'end';
export type WidthLimits = {
  min: number;
  max: number;
  /** Moved far enough below the least width, the side closes: its width is 0 then. */
  closes?: boolean;
};

/** Never under the least, also where the most is less than that: a narrow window. */
export const widthWithin = (width: number, { min, max }: WidthLimits): number =>
  Math.max(min, Math.min(Math.round(width), max));

/** Whether the side ends at the right edge of the window: the end one, or the start one in RTL. */
const isAtRight = (side: Side, isRtl: boolean): boolean => (side === 'end') !== isRtl;

/**
 * The width for a pointer at `point`. A side reaches from an edge of the window to its handle, so it
 * is as wide as the pointer is away from that edge.
 */
export function widthAt(
  point: number,
  box: { left: number; right: number },
  limits: WidthLimits,
  atRight: boolean,
): number {
  const width = atRight ? box.right - point : point - box.left;
  return limits.closes === true && width < limits.min / 2 ? 0 : widthWithin(width, limits);
}

/** The width after a key, or undefined for a key that is not the handle's. */
export function widthForKey(
  key: string,
  width: number,
  limits: WidthLimits,
  atRight: boolean,
): number | undefined {
  // The handle is at the inner edge: moving it towards the content makes the side wider
  const [wider, narrower] = atRight ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
  if (key === wider) return widthWithin(width + STEP, limits);
  const least = limits.closes === true ? 0 : limits.min;
  if (key === narrower) return width <= limits.min ? least : widthWithin(width - STEP, limits);
  if (key === 'Home') return least;
  return key === 'End' ? limits.max : undefined;
}

export type SideSize = WidthLimits & {
  /** 0 while the side is closed. */
  width: number;
  side: Side;
  /** How wide it gets when a key opens it again. */
  whole?: number;
};

/**
 * Lets the handle at the edge of a side be dragged and moved with the keys. `read` gives the width
 * as it is now, `tell` gets the new one when it differs. Returns what takes the listeners away.
 */
export function holdSideWidth(
  handle: HTMLElement,
  read: () => SideSize,
  tell: (width: number) => void,
): () => void {
  return holdDrag(handle, {
    now: () => read().width,
    at: ({ x }, box, isRtl) => widthAt(x, box, read(), isAtRight(read().side, isRtl)),
    key: (key, isRtl) => {
      const { width, whole, side, ...limits } = read();
      const next = widthForKey(key, width, limits, isAtRight(side, isRtl));
      return width === 0 && next === limits.min ? (whole ?? next) : next;
    },
    tell,
  });
}
