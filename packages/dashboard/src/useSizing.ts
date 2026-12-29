/** The edge or the corner of a widget under the pointer: it follows it, and shows which cells it will take. */
import { useEffect, useLayoutEffect, useRef, useState } from '#jsx';
import { followDrag, motionMs } from '#ui/internal';

import { gridOf, isRtl, pitchOf, widgetOf, type ElementRef } from './gridOnPage';
import { dressFrame, fitFrame } from './widgetFit';
import { fitting, leastFor, type Limits, type Size } from './widgetGrid';

export type Pointer = { button: number; clientX: number; clientY: number };
/** What is taken: the side at the end, the one below, or the corner between them. */
export type Edge = 'width' | 'height' | 'both';
export type Sizing = {
  id: string;
  size: Size;
  /** It cannot get smaller: what is in it would not fit. */
  isLeast: boolean;
};

/** How far it gives way beyond the least and the most that it can be, in px. */
const GIVE = 20;
/** Past an end, it follows less and less. */
export function held(value: number, least: number, most: number): number {
  const over = value < least ? least - value : Math.max(0, value - most);
  const give = (GIVE * over) / (over + 4 * GIVE);
  return value < least ? least - give : Math.min(value, most) + give;
}

const isSame = (a: Size, b: Size): boolean => a.width === b.width && a.height === b.height;

export type Sized = {
  id: string;
  edge: Edge;
  size: Size;
  limits: Limits;
  onSize: (size: Size) => void;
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
  const letGoRef = useRef<{ frame: HTMLElement; box: DOMRect } | undefined>(undefined);
  useLayoutEffect(() => {
    const letGo = letGoRef.current;
    if (sizing !== undefined || letGo === undefined) return;
    letGoRef.current = undefined;
    const { frame, box } = letGo;
    const duration = motionMs(frame, 'slow');
    // `animate` is not in every DOM, whatever the types say
    if (duration <= 0 || !('animate' in document.documentElement)) return;
    const now = frame.getBoundingClientRect();
    frame.animate(
      [box, now].map(({ width, height }) => ({
        width: `${String(width)}px`,
        height: `${String(height)}px`,
      })),
      { duration, easing: 'ease-out' },
    );
  }, [sizing]);

  const start = (e: Pointer, { id, edge, size: from, limits, onSize }: Sized): void => {
    const [root, grid] = [rootRef.current, gridOf(rootRef.current)];
    const frame = widgetOf(root, id)?.querySelector<HTMLElement>('[data-widget-frame]');
    if (e.button !== 0 || grid === undefined || !frame) return;
    const box = frame.getBoundingClientRect();
    const at = grid.getBoundingClientRect();
    const pitch = pitchOf(grid, columns, cell);
    const aside = isRtl(grid) ? -1 : 1;
    const sides = (['width', 'height'] as const).filter((name) => edge === 'both' || edge === name);
    const side = (name: keyof Size, way: number): number => {
      if (!sides.includes(name)) return box[name];
      const [step, gap] = [pitch[name], pitch.gap[name]];
      return held(box[name] + way, limits.min[name] * step - gap, limits.max[name] * step - gap);
    };
    const cellsAt = (name: keyof Size, asked: number, least: number): number => {
      if (!sides.includes(name)) return from[name];
      const [step, gap] = [pitch[name], pitch.gap[name]];
      return Math.max(
        Math.round((asked + gap) / step),
        least > asked ? leastFor(name, least, step, gap, from[name]) : 0,
      );
    };
    /** Shows it as large as the pointer asks, or as small as what is in it lets it be. */
    const sizeAt = (x: number, y: number): Omit<Sizing, 'id'> => {
      // The page may have been scrolled since
      const now = grid.getBoundingClientRect();
      const asked = {
        width: side('width', (x - e.clientX - (now.left - at.left)) * aside),
        height: side('height', y - e.clientY - (now.top - at.top)),
      };
      const fit = fitFrame(frame, asked, sides, {
        width: Math.max(box.width, asked.width),
        height: Math.max(box.height, asked.height),
      });
      const isLeast = sides.some(
        (name) =>
          fit[name] > asked[name] + 1 ||
          asked[name] < limits.min[name] * pitch[name] - pitch.gap[name] - 1,
      );
      dressFrame(frame, {
        width: held(asked.width, fit.width, Infinity),
        height: held(asked.height, fit.height, Infinity),
      });
      const size = {
        width: cellsAt('width', asked.width, fit.width),
        height: cellsAt('height', asked.height, fit.height),
      };
      return { size: fitting(size, limits), isLeast };
    };
    let last: Omit<Sizing, 'id'> | undefined;
    stopRef.current = followDrag(
      e.clientY,
      {
        move: (y, x) => {
          // Past the framework: what is in the widgets need not be drawn again for each pixel
          const next = sizeAt(x, y);
          if (last !== undefined && isSame(last.size, next.size) && last.isLeast === next.isLeast)
            return;
          last = next;
          before();
          setSizing({ id, ...next });
        },
        drop: (y, x) => {
          const { size } = sizeAt(x, y);
          if (!isSame(size, from)) onSize(size);
        },
        stop: () => {
          stopRef.current = undefined;
          if (last === undefined) {
            dressFrame(frame, undefined);
            return;
          }
          letGoRef.current = { frame, box: frame.getBoundingClientRect() };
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
