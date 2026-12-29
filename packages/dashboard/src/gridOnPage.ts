/** Reads the grid of a `WidgetDashboard` from the page, and lets its widgets glide on it. */
import { useLayoutEffect, useRef, useState } from '#jsx';
import { comeFrom, motionMs, seenBox, type Box } from '#ui/internal';

import { GAP, type Cell, type Size, type Spot } from './widgetGrid';

export type ElementRef = { readonly current: HTMLElement | null };

/** A style with properties of its own: the types know only those of CSS. */
export const varsOf = (style: Record<string, string>): Record<string, string> => style;

export const styleOf = ({ column, row, width, height }: Spot): Record<string, string> => ({
  gridColumn: `${String(column)} / span ${String(width)}`,
  gridRow: `${String(row)} / span ${String(height)}`,
});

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
export const isRtl = (el: HTMLElement | null | undefined): boolean =>
  el !== null && el !== undefined && getComputedStyle(el).direction === 'rtl';

/** From the start of a cell to that of the next, in px, as they are seen now. */
export const pitchOf = (grid: HTMLElement, columns: number, cell: Size): Size => ({
  width: (grid.getBoundingClientRect().width + GAP) / columns,
  height: cell.height + GAP,
});

/** The cell whose corner is nearest to a point, for something this wide. */
export const cellAt = (
  { x, y }: { x: number; y: number },
  width: number,
  columns: number,
  pitch: Size,
): Cell => ({
  column: Math.max(1, Math.min(columns + 1 - width, Math.round(x / pitch.width) + 1)),
  row: Math.max(1, Math.round(y / pitch.height) + 1),
});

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
