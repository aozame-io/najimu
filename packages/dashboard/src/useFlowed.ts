/** Where the widgets are when there is no room for what the user arranged: as high there as what is in them. */
import { useLayoutEffect, useState } from '#jsx';

import { contentOf, widgetOf, type ElementRef } from './gridOnPage';
import { overOf } from './widgetFit';
import {
  cellsFor,
  flowed,
  gapOf,
  type Limits,
  type Shown,
  type Size,
  type Spot,
} from './widgetGrid';

/** With more room, what is in a widget can show more, and need more again. */
const TIMES = 4;

/** How many rows it takes until nothing in it is cut off, and never fewer than the user gave it. */
function rowsFor(root: HTMLElement, { id, height }: Spot, cell: Size, most: number): number {
  const frame = widgetOf(root, id)?.querySelector<HTMLElement>('[data-widget-frame]');
  const content = contentOf(root, id);
  if (!frame || content === undefined) return height;
  const gap = gapOf(cell.height);
  const tried = (rows: number, left: number): number => {
    frame.style.height = `${String(rows * cell.height - gap)}px`;
    const over = overOf(content).height;
    if (over === 0 || rows >= most || left === 0) return rows;
    return tried(Math.min(most, rows + cellsFor(over, cell.height, 0)), left - 1);
  };
  const rows = tried(height, TIMES);
  frame.style.removeProperty('height');
  return rows;
}

/**
 * The sizes are those of the arrangement. Where the widgets follow each other they have other widths,
 * and a list that fitted would be cut off: there each one gets as high as it needs, up to its `maxSize`.
 */
export function useFlowed(
  rootRef: ElementRef,
  spots: readonly Spot[],
  shown: Shown,
  cell: Size,
  limitsFor: (id: string) => Limits | undefined,
): Spot[] {
  const [rows, setRows] = useState<Readonly<Record<string, number>>>({});
  const isWhole = shown.how === 'whole';
  // After every drawing: what is in them can be another thing each time
  useLayoutEffect(() => {
    const { current: root } = rootRef;
    if (root === null || isWhole) return undefined;
    const measure = (): void => {
      const next = Object.fromEntries(
        spots.map((spot) => [
          spot.id,
          rowsFor(root, spot, cell, limitsFor(spot.id)?.max.height ?? spot.height),
        ]),
      );
      setRows((was) => (JSON.stringify(was) === JSON.stringify(next) ? was : next));
    };
    measure();
    // What loads its data itself is drawn later, without the dashboard
    const sizes = 'ResizeObserver' in globalThis ? new ResizeObserver(measure) : undefined;
    const parts = new MutationObserver(measure);
    spots.forEach(({ id }) => {
      const content = contentOf(root, id);
      if (content === undefined) return;
      [...content.children].forEach((el) => sizes?.observe(el));
      parts.observe(content, { childList: true, characterData: true, subtree: true });
    });
    return () => {
      sizes?.disconnect();
      parts.disconnect();
    };
  });
  if (isWhole) return [...spots];
  const high = spots.map((spot) => ({
    ...spot,
    height: Math.max(spot.height, rows[spot.id] ?? 0),
  }));
  return flowed(high, shown);
}
