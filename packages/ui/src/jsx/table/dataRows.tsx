/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { loadDrawNow, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from '#jsx';

import { sightOf } from '../lists/sight';
import { useKept, useNow } from '../lists/useKept';
import { freeWidths, keepWidths } from './columnWidths';
import type { RowId } from './dataTableProps';
import { heightsIn, rowOf, scaleOf, useGapWatch } from './rowsOnPage';
import {
  AT_FIRST,
  covers,
  createHeights,
  partsOf,
  rowsAt,
  withRoom,
  type Range,
} from './rowWindow';

import s from './dataTable.module.css';

export type DataRowsProps<Row> = {
  rows: readonly Row[];
  /** So many that only those near what is in sight are drawn. */
  isMany: boolean;
  /** Draws a row, or takes the one of the last time. `at` is its place among many, for `data-row`. */
  children: (row: Row, keep: ReturnType<typeof useKept>, at: number | undefined) => ReactNode;
  /** What is there in place of rows. */
  empty: ReactNode;
};

/**
 * Whether a server drew this table and the browser takes it over now. A server draws all rows, for pages
 * without a script, and what is drawn first in the browser has to be the same.
 */
function isTakenOver(count: number): boolean {
  if (typeof document === 'undefined') return true;
  return document.querySelector(`tbody[data-whole="${String(count)}"]`) !== null;
}

/**
 * The rows of a table. Of many only those near what is in sight are on the page, with room in place of the
 * others. It is a part of its own, so that a scroll does not sort and filter all rows again.
 */
export function DataRows<Row extends { id: RowId }>(props: DataRowsProps<Row>) {
  const { rows, isMany, children, empty } = props;
  const bodyRef = useRef<HTMLTableSectionElement>(null);
  const heights = useRef(createHeights()).current;
  /** The rows that stay, as something may go on in them. */
  const heldRef = useRef<{ focus?: string | undefined; press?: string | undefined }>({});
  const beforeRef = useRef(rows);
  const [seen, setSeen] = useState<Range | undefined>(undefined);
  const [whole, setWhole] = useState<'server' | 'print' | undefined>(() =>
    isMany && isTakenOver(rows.length) ? 'server' : undefined,
  );
  const isPart = isMany && whole === undefined;
  const now = useNow({ rows, isPart });
  const keep = useKept();

  const inSight = (body: HTMLElement, all: readonly Row[]): Range | undefined => {
    const box = body.getBoundingClientRect();
    // In something that is closed
    if (box.height === 0 || all.length === 0) return undefined;
    const sight = sightOf(body);
    const scale = scaleOf(body, box.height);
    return rowsAt(
      all.length,
      (at) => heights.of(String(all[at]?.id)),
      (sight.top - box.top) / scale,
      (sight.bottom - box.top) / scale,
    );
  };
  /** Draws other rows, if some that are needed are not there. */
  const look = (): void => {
    const body = bodyRef.current;
    const needed = body === null ? undefined : inSight(body, now.current.rows);
    if (needed === undefined) return;
    setSeen((drawn) => (covers(drawn ?? AT_FIRST, needed) ? drawn : withRoom(needed)));
  };
  /** The same rows once more, with other room for those that are not there. */
  const drawAgain = (): void => setSeen((drawn) => [...(drawn ?? AT_FIRST)]);
  const measure = (): void => {
    const body = bodyRef.current;
    if (body === null || body.offsetHeight === 0) return;
    heights.measure(
      heightsIn(body).flatMap(([at, height]) => {
        const id = now.current.rows[at]?.id;
        return id === undefined ? [] : [[String(id), height] as const];
      }),
    );
  };

  // A table that was short until now: the page must not get shorter for a moment, or its scrolling is lost
  let first = seen;
  const shownBody = bodyRef.current;
  if (isPart && shownBody !== null && !heights.isKnown() && beforeRef.current.length > 0) {
    if (shownBody.offsetHeight > 0)
      heights.guess(shownBody.offsetHeight / beforeRef.current.length);
    const near = inSight(shownBody, rows);
    first = near === undefined ? seen : withRoom(near);
  }

  useLayoutEffect(() => {
    beforeRef.current = rows;
    const table = bodyRef.current?.closest('table');
    if (!isPart || table === null || table === undefined) return;
    keepWidths(table);
    const wasKnown = heights.isKnown();
    measure();
    if (!wasKnown && heights.isKnown()) drawAgain();
    look();
  });
  useEffect(() => {
    if (whole !== 'server') return;
    // With their own heights and widths, so that nothing moves when most of them go
    const table = bodyRef.current?.closest('table');
    if (isMany && table !== null && table !== undefined) keepWidths(table);
    measure();
    look();
    setWhole(undefined);
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- once, after the browser took over the page
  }, []);
  useEffect(() => {
    const body = bodyRef.current;
    if (body === null || !isMany) return undefined;
    const onUse = ({ type, target }: Event): void => {
      const id = now.current.rows[rowOf(body, target) ?? -1]?.id;
      heldRef.current[type === 'focusin' ? 'focus' : 'press'] = String(id);
    };
    const onScroll = ({ target }: Event): void => {
      if (now.current.isPart && target instanceof Node && target.contains(body)) look();
    };
    let drawNow = (change: () => void): void => change();
    const load = async (): Promise<void> => {
      try {
        drawNow = await loadDrawNow();
      } catch {
        // All rows then come a moment later, which is too late only for a script that prints at once
      }
    };
    void load();
    const onPrint = (): void => {
      drawNow(() => setWhole('print'));
      // All rows are there, and the paper has another width
      const table = body.closest('table');
      if (table !== null) freeWidths(table);
    };
    const onPrinted = (): void => setWhole((is) => (is === 'print' ? undefined : is));
    body.addEventListener('focusin', onUse);
    body.addEventListener('pointerdown', onUse);
    // Whatever scrolls around the table
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    addEventListener('resize', look);
    addEventListener('beforeprint', onPrint);
    addEventListener('afterprint', onPrinted);
    return () => {
      body.removeEventListener('focusin', onUse);
      body.removeEventListener('pointerdown', onUse);
      document.removeEventListener('scroll', onScroll, { capture: true });
      removeEventListener('resize', look);
      removeEventListener('beforeprint', onPrint);
      removeEventListener('afterprint', onPrinted);
    };
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- they read what is there now
  }, [isMany]);
  useEffect(() => {
    const table = bodyRef.current?.closest('table');
    const box = table?.parentElement;
    if (!isPart || !table || !box || typeof ResizeObserver === 'undefined') return undefined;
    let width: number | undefined;
    const sizes = new ResizeObserver(() => {
      const isOther = width !== undefined && width !== box.clientWidth;
      width = box.clientWidth;
      if (width === 0) return;
      if (isOther) {
        heights.forget();
        freeWidths(table);
        keepWidths(table);
        measure();
        drawAgain();
      } else look();
    });
    sizes.observe(box);
    return () => sizes.disconnect();
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- the same
  }, [isPart]);
  useGapWatch(bodyRef, isPart, look);

  const draw = ([from, to]: Range): ReactNode[] =>
    rows.slice(from, to).map((row, i) => children(row, keep, isMany ? from + i : undefined));
  const gap = (from: number, to: number): ReactNode => {
    if (from >= to) return null;
    const height = rows.slice(from, to).reduce((sum, { id }) => sum + heights.of(String(id)), 0);
    // A name for its place, not for its rows: the same one is there while someone scrolls
    const place = from === 0 ? 'top' : to === rows.length ? 'bottom' : `after ${String(from)}`;
    return (
      <tr key={`gap ${place}`} className={s['gap']} aria-hidden="true" data-gap="">
        {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label -- 描いていない行の分の、空の場所 */}
        <td style={{ height: `${String(height)}px` }} />
      </tr>
    );
  };
  const drawPart = (): ReactNode[] => {
    const { focus, press } = heldRef.current;
    const held = [focus, press].flatMap((id) =>
      id === undefined ? [] : [rows.findIndex((row) => String(row.id) === id)],
    );
    const parts = partsOf(rows.length, first ?? AT_FIRST, held);
    return [
      ...parts.flatMap((part, i) => [gap(parts[i - 1]?.[1] ?? 0, part[0]), ...draw(part)]),
      gap(parts.at(-1)?.[1] ?? 0, rows.length),
    ];
  };
  return (
    <tbody ref={bodyRef} data-whole={isMany && whole === 'server' ? rows.length : undefined}>
      {isPart ? drawPart() : draw([0, rows.length])}
      {empty}
    </tbody>
  );
}
