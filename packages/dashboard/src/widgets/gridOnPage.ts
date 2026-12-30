/** Reads the grid of a `WidgetDashboard` from the page, and lets its widgets glide on it. */
import { useLayoutEffect, useRef, useState } from '#jsx';
import { comeFrom, motionMs, seenBox, type Box } from '#ui/internal';

import { gapIn, gapOf, type Cell, type Size, type Spot } from './widgetGrid';

export type ElementRef = { readonly current: HTMLElement | null };

/** A style with properties of its own: the types know only those of CSS. */
export const varsOf = (style: Record<string, string>): Record<string, string> => style;

export function styleOf({ column, row, width, height }: Spot): Record<string, string> {
  return {
    gridColumn: `${String(column)} / span ${String(width)}`,
    gridRow: `${String(row)} / span ${String(height)}`,
  };
}

export type KeyPress = { key: string; repeat?: boolean; preventDefault: () => void };
/** What presses a button. Held down, it is one press. */
export const isPress = (e: KeyPress): boolean =>
  (e.key === 'Enter' || e.key === ' ') && e.repeat !== true;

export const gridOf = (root: HTMLElement | null): HTMLElement | undefined =>
  root?.querySelector<HTMLElement>('[data-widget-grid]') ?? undefined;
export const widgetsOf = (root: HTMLElement | null): HTMLElement[] => [
  ...(root?.querySelectorAll<HTMLElement>('[data-widget]') ?? []),
];
export const widgetOf = (root: HTMLElement | null, id: string): HTMLElement | undefined =>
  widgetsOf(root).find((el) => el.dataset['widget'] === id);
/** What a widget is pressed and dragged by. */
export const handleOf = (root: HTMLElement | null, id: string): HTMLElement | undefined =>
  widgetOf(root, id)?.querySelector<HTMLElement>('[data-drag-handle]') ?? undefined;
export const contentOf = (root: HTMLElement | null, id: string): HTMLElement | undefined =>
  widgetOf(root, id)?.querySelector<HTMLElement>('[data-widget-content]') ?? undefined;
export const isRtl = (el: HTMLElement | null | undefined): boolean =>
  el !== null && el !== undefined && getComputedStyle(el).direction === 'rtl';

/** From the start of a cell to that of the next, in px, as they are seen now, and the room between two widgets. */
export type Pitch = Size & { gap: Size };
export function pitchOf(grid: HTMLElement, columns: number, cell: Size): Pitch {
  const { width: all } = grid.getBoundingClientRect();
  const gap = { width: gapIn(all, columns, cell.width), height: gapOf(cell.height) };
  return { width: (all + gap.width) / columns, height: cell.height, gap };
}

/** How large a widget with so many cells is, in px. */
export const pxOf =
  ({ width, height, gap }: Pitch) =>
  (cells: Size): Size => ({
    width: cells.width * width - gap.width,
    height: cells.height * height - gap.height,
  });

/** How much of a cell something has to be moved before it goes to the next one. */
const MEANT = 0.2;
/** Whole cells for a way of so many. A short one is one cell and not none: it was meant. */
export const stepsOf = (way: number): number =>
  Math.abs(way) < MEANT ? 0 : Math.sign(way) * Math.max(1, Math.round(Math.abs(way)));

const line = (way: number, from: number | undefined): number =>
  from === undefined ? Math.round(way) + 1 : from + stepsOf(way + 1 - from);
/** The cell whose corner is nearest to a point, for something this large. Beside the grid, it is the nearest one at its edge. */
export const cellAt = (
  { x, y }: { x: number; y: number },
  size: Size,
  { columns, rows }: { columns: number; rows: number },
  pitch: Size,
  /** Where it was: from there, a short way is one step already. */
  was: Cell | undefined,
): Cell => {
  const column = line(x / pitch.width, was?.column);
  const row = line(y / pitch.height, was?.row);
  return {
    column: Math.max(1, Math.min(columns + 1 - size.width, column)),
    row: Math.max(1, Math.min(rows + 1 - size.height, row)),
  };
};

/** How wide an element is. Undefined until the page has it. */
export function useWidth(ref: ElementRef): number | undefined {
  const [width, setWidth] = useState<number | undefined>(undefined);
  useLayoutEffect(() => {
    const el = ref.current;
    if (el === null) return undefined;
    const measure = (): void => setWidth(el.getBoundingClientRect().width || undefined);
    measure();
    if (!('ResizeObserver' in globalThis)) return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}

/** Where the widgets were before they change their places. */
type Before = { current: ReadonlyMap<HTMLElement, Box> | undefined };

/** `mark`, called right before the places change, lets the widgets glide to their new cells. */
export function useGlide(rootRef: ElementRef): { mark: () => void; beforeRef: Before } {
  const beforeRef: Before = useRef<ReadonlyMap<HTMLElement, Box> | undefined>(undefined);
  const mark = (): void => {
    beforeRef.current = new Map(widgetsOf(rootRef.current).map((el) => [el, seenBox(el)]));
  };
  return { mark, beforeRef };
}

export function useCellGlide(rootRef: ElementRef, beforeRef: Before, places: string): void {
  useLayoutEffect(() => {
    const [root, before] = [rootRef.current, beforeRef.current];
    beforeRef.current = undefined;
    if (root === null || before === undefined) return;
    // What is dragged comes from where the pointer let it go
    const still = [...before].filter(
      ([el]) => el.isConnected && el.querySelector('[data-dragging]') === null,
    );
    comeFrom(new Map(still), motionMs(root, 'slow'));
  }, [rootRef, beforeRef, places]);
}
