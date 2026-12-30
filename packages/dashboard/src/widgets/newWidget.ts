/** A widget that comes from the list: a card there, and a widget as soon as it is over the dashboard. */
import { useRef } from '#jsx';
import type { DragPicture } from '#ui/internal';

import { gridOf, pitchOf, pxOf, widgetOf, type ElementRef } from './gridOnPage';
import { sizeOf, type Size } from './widgetGrid';
import type { DashboardWidget } from './widgetTypes';

/** What is dragged out of the list has this before its name: it is not on the dashboard yet. */
const NEW = 'new:';
export const newId = (widget: string): string => `${NEW}${widget}`;
/** The name of the widget, for what comes from the list. */
export const nameIn = (id: string): string | undefined =>
  id.startsWith(NEW) ? id.slice(NEW.length) : undefined;

export function useNewWidget(
  rootRef: ElementRef,
  { columns, cell }: { columns: number; cell: Size },
  widgetWith: (name: string) => DashboardWidget | undefined,
) {
  /** What the last one was called when it was put on the dashboard. */
  const calledRef = useRef<string | undefined>(undefined);
  const widgetIn = (id: string): DashboardWidget | undefined => {
    const name = nameIn(id);
    return name === undefined ? undefined : widgetWith(name);
  };
  const sizeIn = (widget: DashboardWidget): Size => {
    const size = sizeOf(widget, {}, cell);
    return { ...size, width: Math.min(size.width, columns) };
  };
  return {
    calledRef,
    widgetIn,
    sizeIn,
    /** How it looks over the dashboard, and once it was let go, the widget that it is there. */
    picture: (id: string): DragPicture | undefined => {
      const [grid, widget] = [gridOf(rootRef.current), widgetIn(id)];
      if (grid === undefined || widget === undefined) return undefined;
      const { current: called } = calledRef;
      const place = called === undefined ? grid : widgetOf(rootRef.current, called);
      const element = place?.querySelector<HTMLElement>(
        called === undefined ? '[data-widget-coming] [data-widget-frame]' : '[data-widget-frame]',
      );
      return {
        ...pxOf(pitchOf(grid, columns, cell))(sizeIn(widget)),
        element: element ?? undefined,
      };
    },
  };
}
