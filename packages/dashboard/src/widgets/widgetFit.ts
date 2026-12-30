/** How small a widget can get: until what is in it no longer fits. */
import { useEffect, useRef } from '#jsx';

import { contentOf, gridOf, pitchOf, pxOf, widgetOf, type ElementRef } from './gridOnPage';
import type { Limits, Size } from './widgetGrid';

/** What is a hair too large is no reason to stop: lines and shadows round up. */
const HAIR = 2;

type Side = keyof Size;

/** How much of what is in it does not fit, in px. */
export function overOf(content: HTMLElement): Size {
  const width = content.scrollWidth - content.clientWidth;
  const height = content.scrollHeight - content.clientHeight;
  return { width: width > HAIR ? width : 0, height: height > HAIR ? height : 0 };
}
/** Makes a frame so large. `undefined` gives it the size of its cells back. */
export function dressFrame(frame: HTMLElement, size: Size | undefined): void {
  frame.toggleAttribute('data-sized', size !== undefined);
  (['width', 'height'] as const).forEach((side) => {
    if (size === undefined) frame.style.removeProperty(`--sized-${side}`);
    else frame.style.setProperty(`--sized-${side}`, `${String(size[side])}px`);
  });
}

/** How far to look for a larger size that holds more of it. */
const FURTHER = 8;
/** The cells can get this much narrower with the page, and what is in the widget still has to fit. */
const NARROWEST = 0.9;

export type Fit = {
  /** The cells that it gets when it should have `asked`. */
  settle: (asked: Size) => Size;
  /** The fewest cells of a side with so many of the other. */
  least: (side: Side, other: number) => number;
};

/**
 * Tries sizes on a widget, in cells. With less room what is in it shows less, so it may fit into
 * 3 rows and not into 4: from there it goes on the way that it was pulled, and never back.
 */
export function fitOf(
  frame: HTMLElement,
  from: Size,
  { min, max }: Limits,
  px: (cells: Size) => Size,
): Fit {
  const content = frame.querySelector<HTMLElement>('[data-widget-content]');
  const known = new Map<string, boolean>();
  const measure = (cells: Size): boolean => {
    if (content === null || (cells.width === from.width && cells.height === from.height))
      return true;
    const was = (['width', 'height'] as const).map((side) =>
      Number.parseFloat(frame.style.getPropertyValue(`--sized-${side}`)),
    );
    const { width, height } = px(cells);
    dressFrame(frame, { width: cells.width < from.width ? width * NARROWEST : width, height });
    const over = overOf(content);
    const [wide = Number.NaN, high = Number.NaN] = was;
    dressFrame(frame, Number.isNaN(wide) ? undefined : { width: wide, height: high });
    return over.width === 0 && over.height === 0;
  };
  const fits = (side: Side, count: number, other: number): boolean => {
    const cells =
      side === 'width' ? { width: count, height: other } : { width: other, height: count };
    const key = `${String(cells.width)} ${String(cells.height)}`;
    const isFitting = known.get(key) ?? measure(cells);
    known.set(key, isFitting);
    return isFitting;
  };
  /** The first that fits, from one count to another. */
  const first = (side: Side, start: number, end: number, other: number): number | undefined => {
    const way = Math.sign(end - start);
    const counts = Array.from({ length: Math.abs(end - start) + 1 }, (_, at) => start + at * way);
    return counts.find((count) => fits(side, count, other));
  };
  const settleSide = (side: Side, asked: number, other: number): number => {
    const was = from[side];
    if (asked > was)
      return first(side, asked, Math.min(max[side], asked + FURTHER), other) ?? asked;
    return first(side, asked, min[side], other) ?? first(side, asked, was, other) ?? was;
  };
  return {
    settle: (asked) => {
      const width = settleSide('width', asked.width, Math.max(from.height, asked.height));
      return { width, height: settleSide('height', asked.height, width) };
    },
    least: (side, other) => first(side, min[side], from[side], other) ?? from[side],
  };
}

/** The same for a widget of the page, in one step. */
export function settled(
  root: HTMLElement | null,
  { id, width, height }: Size & { id: string },
  asked: Size,
  { columns, cell, limits }: { columns: number; cell: Size; limits: Limits },
): Size {
  const grid = gridOf(root);
  const frame = widgetOf(root, id)?.querySelector<HTMLElement>('[data-widget-frame]');
  if (!frame || grid === undefined || (asked.width === width && asked.height === height))
    return asked;
  return fitOf(frame, { width, height }, limits, pxOf(pitchOf(grid, columns, cell))).settle(asked);
}

/**
 * What was just set in a widget can need more room than there is. Returns what is called with its id
 * then: once it is drawn, `grow` hears how many px more it needs.
 */
export function useGrowing(
  rootRef: ElementRef,
  grow: (id: string, px: number) => void,
): (id: string) => void {
  const setRef = useRef<string | undefined>(undefined);
  useEffect(() => {
    const id = setRef.current;
    setRef.current = undefined;
    const content = id === undefined ? undefined : contentOf(rootRef.current, id);
    const over = content === undefined ? 0 : overOf(content).height;
    if (id !== undefined && over > 0) grow(id, over);
  });
  return (id) => {
    setRef.current = id;
  };
}
