/** How small a widget can get: until what is in it no longer fits. */
import { useEffect, useRef } from '#jsx';

import { contentOf, gridOf, pitchOf, widgetOf, type ElementRef } from './gridOnPage';
import { leastFor, type Size } from './widgetGrid';

/** What is a hair too large is no reason to stop: lines and shadows round up. */
const HAIR = 2;
/** Where less room makes what is in it show less, a little more room can make it show more again. */
const TRIES = 12;

type Side = keyof Size;

/** How much of what is in it does not fit, in px. */
function overOf(content: HTMLElement): Size {
  const width = content.scrollWidth - content.clientWidth;
  const height = content.scrollHeight - content.clientHeight;
  return { width: width > HAIR ? width : 0, height: height > HAIR ? height : 0 };
}
const range = (length: number): number[] => Array.from({ length }, (_, at) => at);

/** Makes a frame so large. `undefined` gives it the size of its cells back. */
export function dressFrame(frame: HTMLElement, size: Size | undefined): void {
  frame.toggleAttribute('data-sized', size !== undefined);
  (['width', 'height'] as const).forEach((side) => {
    if (size === undefined) frame.style.removeProperty(`--sized-${side}`);
    else frame.style.setProperty(`--sized-${side}`, `${String(size[side])}px`);
  });
}

/**
 * The size nearest to `asked`, in px, that holds what is in the widget, and leaves the frame like
 * that. It gets larger than asked only on the `sides` that are changed.
 */
export function fitFrame(
  frame: HTMLElement,
  asked: Size,
  sides: readonly Side[],
  /** No more than this is needed: it was as large before. */
  most: Size,
): Size {
  const content = frame.querySelector<HTMLElement>('[data-widget-content]');
  const now = { ...asked };
  dressFrame(frame, now);
  if (content === null) return now;
  const grow = (side: Side, by: number): void => {
    now[side] = Math.max(asked[side], Math.min(most[side], now[side] + Math.ceil(by)));
    dressFrame(frame, now);
  };
  if (sides.includes('width'))
    range(TRIES).forEach(() => {
      const { width } = overOf(content);
      if (width > 0) grow('width', width);
    });
  if (sides.includes('height'))
    range(TRIES).forEach(() => {
      const { height } = overOf(content);
      if (height > 0) grow('height', height);
    });
  else if (overOf(content).height > 0) {
    // Narrower, a text needs more lines than there is room for: halfway, until it is known where
    let [no, yes] = [now.width, Math.max(now.width, most.width)];
    range(8).forEach(() => {
      now.width = (no + yes) / 2;
      dressFrame(frame, now);
      if (overOf(content).height > 0) no = now.width;
      else yes = now.width;
    });
    now.width = Math.ceil(yes);
    dressFrame(frame, now);
  }
  return now;
}

/** The cells that a widget gets when it should have `asked`: not fewer than what is in it needs. */
export function fittedCells(
  root: HTMLElement | null,
  { id, width, height }: Size & { id: string },
  asked: Size,
  { columns, cell }: { columns: number; cell: Size },
): Size {
  const from: Size = { width, height };
  const grid = gridOf(root);
  const frame = widgetOf(root, id)?.querySelector<HTMLElement>('[data-widget-frame]');
  const sides = (['width', 'height'] as const).filter((side) => asked[side] < from[side]);
  if (!frame || grid === undefined || sides.length === 0) return asked;
  const pitch = pitchOf(grid, columns, cell);
  const px = (cells: Size): Size => ({
    width: cells.width * pitch.width - pitch.gap.width,
    height: cells.height * pitch.height - pitch.gap.height,
  });
  const [now, next] = [px(from), px(asked)];
  const most = {
    width: Math.max(now.width, next.width),
    height: Math.max(now.height, next.height),
  };
  const fit = fitFrame(frame, next, sides, most);
  dressFrame(frame, undefined);
  const atLeast = (side: Side): number =>
    fit[side] > next[side]
      ? Math.max(asked[side], leastFor(side, fit[side], pitch[side], pitch.gap[side], from[side]))
      : asked[side];
  return { width: atLeast('width'), height: atLeast('height') };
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
