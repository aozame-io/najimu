/** The edge or the corner of a widget under the pointer: it follows it, and shows which cells it will take. */
import { useEffect, useLayoutEffect, useRef, useState } from '#jsx';
import { followDrag, motionMs } from '#ui/internal';

import { gridOf, isRtl, pitchOf, pxOf, stepsOf, widgetOf, type ElementRef } from './gridOnPage';
import { dressFrame, fitOf } from './widgetFit';
import { fitting, type Limits, type Size, type Spot } from './widgetGrid';

export type Pointer = { button: number; clientX: number; clientY: number };
/** What is taken: 1 is the side at the end and the one below, -1 the other two. A corner is both. */
export type Edge = { x: -1 | 0 | 1; y: -1 | 0 | 1 };
/** Where its sides will be. */
export type Sizing = { spot: Spot; edge: Edge };

const isSame = (a: Size, b: Size): boolean => a.width === b.width && a.height === b.height;

export type Sized = {
  edge: Edge;
  spot: Spot;
  limits: Limits;
  onSize: (sizing: Sizing) => void;
};

export function useSizing(
  rootRef: ElementRef,
  { columns, cell }: { columns: number; cell: Size },
  /** Called right before another size shows. */
  before: () => void,
) {
  const [sizing, setSizing] = useState<Sizing | undefined>(undefined);
  const stopRef = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => stopRef.current?.(), []);

  /** Where the pointer let it go: from there it glides to its cells. */
  const letGoRef = useRef<{ frame: HTMLElement; box: DOMRect; isBack: boolean } | undefined>(
    undefined,
  );
  useLayoutEffect(() => {
    const letGo = letGoRef.current;
    if (sizing !== undefined || letGo === undefined) return;
    letGoRef.current = undefined;
    const { frame, box, isBack } = letGo;
    const duration = motionMs(frame, 'slow');
    // `animate` is not in every DOM, whatever the types say
    if (duration <= 0 || !('animate' in document.documentElement)) return;
    const now = frame.getBoundingClientRect();
    frame.animate(
      [box, now].map(({ left, right, top, width, height }) => ({
        width: `${String(width)}px`,
        height: `${String(height)}px`,
        translate: `${String(isBack ? right - now.right : left - now.left)}px ${String(top - now.top)}px`,
      })),
      { duration, easing: 'ease-out' },
    );
  }, [sizing]);

  const start = (e: Pointer, { edge, spot: from, limits, onSize }: Sized): void => {
    const [root, grid] = [rootRef.current, gridOf(rootRef.current)];
    const frame = widgetOf(root, from.id)?.querySelector<HTMLElement>('[data-widget-frame]');
    if (e.button !== 0 || grid === undefined || !frame) return;
    const box = frame.getBoundingClientRect();
    const at = grid.getBoundingClientRect();
    const pitch = pitchOf(grid, columns, cell);
    const aside = isRtl(grid) ? -1 : 1;
    const px = pxOf(pitch);
    const [least, most] = [px(limits.min), px(limits.max)];
    const fit = fitOf(frame, from, limits, px);
    /** Shows it as large as the pointer asks, and never smaller than what is in it lets it be. */
    const sizeAt = (x: number, y: number): Size => {
      // The page may have been scrolled since
      const now = grid.getBoundingClientRect();
      const way = {
        width: (x - e.clientX - (now.left - at.left)) * aside * edge.x,
        height: (y - e.clientY - (now.top - at.top)) * edge.y,
      };
      const asked = {
        width: from.width + stepsOf(way.width / pitch.width),
        height: from.height + stepsOf(way.height / pitch.height),
      };
      const size = fit.settle(fitting(asked, limits));
      const end = px({
        width: way.width < 0 ? fit.least('width', Math.max(from.height, size.height)) : 0,
        height: way.height < 0 ? fit.least('height', size.width) : 0,
      });
      const shown = (name: keyof Size): number =>
        way[name] === 0
          ? box[name]
          : Math.min(most[name], Math.max(least[name], end[name], box[name] + way[name]));
      dressFrame(frame, { width: shown('width'), height: shown('height') });
      return size;
    };
    /** The sides that are not pulled stay where they are. */
    const sizingOf = ({ width, height }: Size): Sizing => ({
      edge,
      spot: {
        id: from.id,
        column: edge.x < 0 ? from.column + from.width - width : from.column,
        row: edge.y < 0 ? from.row + from.height - height : from.row,
        width,
        height,
      },
    });
    frame.toggleAttribute('data-pulled-start', edge.x < 0);
    frame.toggleAttribute('data-pulled-top', edge.y < 0);
    let last: Size | undefined;
    stopRef.current = followDrag(
      e.clientY,
      {
        move: (y, x) => {
          // Past the framework: what is in the widgets need not be drawn again for each pixel
          const next = sizeAt(x, y);
          if (last !== undefined && isSame(last, next)) return;
          last = next;
          before();
          setSizing(sizingOf(next));
        },
        drop: (y, x) => {
          const size = sizeAt(x, y);
          if (!isSame(size, from)) onSize(sizingOf(size));
        },
        stop: () => {
          stopRef.current = undefined;
          if (last === undefined) {
            dressFrame(frame, undefined);
            return;
          }
          letGoRef.current = { frame, box: frame.getBoundingClientRect(), isBack: aside < 0 };
          dressFrame(frame, undefined);
          before();
          setSizing(undefined);
        },
      },
      e.clientX,
    );
  };
  return { sizing, start };
}
