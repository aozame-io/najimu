/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useEffect, useRef, useState } from '#jsx';

import { cx, styleOf } from '../shared/cx';
import type { Part } from '../shared/data';
import { placeOf, type Scale } from '../shared/scale';
import { useTimeWords } from '../words';
import { joinGroup, tellGroup } from './cursorGroups';
import { nearestRow, partsOf, type TimeRow } from './timeRows';
import { timeText } from './times';
import type { TimeSeries, TimeSpan } from './timeSeriesProps';
import { TimeTip, type Happened } from './timeTip';

import s from './timeSeriesChart.module.css';

type TimeCursorProps = {
  label: string;
  /** Those in the plot, by their time. */
  rows: readonly TimeRow[];
  series: readonly TimeSeries[];
  /** Whether the series at this place is drawn now. */
  isShown: (at: number) => boolean;
  colors: readonly string[];
  isStacked: boolean;
  across: Scale;
  up: Scale;
  events: readonly Happened[];
  write: (value: number) => string;
  writeTime: (time: number) => string;
  group: string | undefined;
  onZoom: ((span: TimeSpan) => void) | undefined;
};

/** A drag shorter than this is a click, in pixels. */
const CLICK = 5;
/** An event is named within this part of the plot from its line, in percent. */
const NEAR = 1;

type Marked = { from: number; to: number };

const spanOf = ({ from, to }: Marked): Marked => ({
  from: Math.min(from, to),
  to: Math.max(from, to),
});

/** Where a key leads to among `count` rows, `at` being the one of now. */
function rowAfter(key: string, at: number, count: number): number | undefined {
  const page = Math.max(1, Math.round(count / 10));
  const steps: Readonly<Record<string, number>> = {
    ArrowRight: 1,
    ArrowUp: 1,
    ArrowLeft: -1,
    ArrowDown: -1,
    PageUp: page,
    PageDown: -page,
    Home: -count,
    End: count,
  };
  const step = steps[key];
  return step === undefined ? undefined : Math.min(count - 1, Math.max(0, at + step));
}

/**
 * Everything that follows the pointer and the keys: the line at the time, the numbers there, and the
 * part that is marked. Only this is drawn again when the pointer moves, and not the lines of the chart.
 * For screen readers it is a slider along the time that says the numbers.
 */
export function TimeCursor(props: TimeCursorProps) {
  const { label, rows, series, isShown, colors, isStacked, across, up, events, group } = props;
  const { write, writeTime, onZoom } = props;
  const words = useTimeWords();
  // Without script there is nothing to move: the slider is there once the page runs
  const [isLive, setIsLive] = useState(false);
  useEffect(() => setIsLive(true), []);
  const [time, setTime] = useState<number | null>(null);
  const [heard, setHeard] = useState<number | null>(null);
  const [marked, setMarked] = useState<Marked | null>(null);
  // Where the drag began. Moves can come faster than the chart is drawn
  const dragRef = useRef<{ x: number; time: number; isFar: boolean } | null>(null);

  useEffect(
    () => (group === undefined ? undefined : joinGroup(group, setHeard)),
    [group, setHeard],
  );
  const show = (next: number | null): void => {
    setTime(next);
    if (group !== undefined) tellGroup(group, setHeard, next);
  };
  // What shows on hover goes away without moving the pointer (WCAG 1.4.13), and so does a drag
  const isOpen = time !== null || marked !== null;
  useEffect(() => {
    if (!isOpen) return undefined;
    const hide = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return;
      dragRef.current = null;
      setMarked(null);
      setTime(null);
      if (group !== undefined) tellGroup(group, setHeard, null);
    };
    document.addEventListener('keydown', hide);
    return () => document.removeEventListener('keydown', hide);
  }, [isOpen, group]);

  const now = time ?? heard;
  const at = now === null ? -1 : nearestRow(rows, now);
  const row = rows[at];
  const parts: (Part | null)[] = row === undefined ? [] : partsOf(row, isStacked);
  const shown = series
    .map((one, index) => ({ ...one, index, value: row?.values[index] ?? null }))
    .filter(({ index }) => isShown(index));
  const textOf = (value: number | null): string => (value === null ? '–' : write(value));
  const left = row === undefined ? 0 : placeOf(across, row.time);
  const reach = ((across.max - across.min) * NEAR) / 100;
  const happened =
    row === undefined
      ? []
      : events.filter(
          ({ from, to }) => row.time >= from - reach && row.time <= (to ?? from) + reach,
        );
  const area = marked === null ? null : spanOf(marked);

  const placeAt = (event: {
    currentTarget: EventTarget | null;
    clientX: number;
  }): number | undefined => {
    if (!(event.currentTarget instanceof Element)) return undefined;
    const box = event.currentTarget.getBoundingClientRect();
    if (box.width === 0) return undefined;
    const part = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
    return across.min + part * (across.max - across.min);
  };
  const zoom = (span: Marked): void => {
    setMarked(null);
    const { from, to } = spanOf(span);
    if (to > from) onZoom?.({ from: timeText(from), to: timeText(to) });
  };

  return (
    <>
      {/* First, so that nothing comes before it: hono/jsx would move it for that, and it would lose the focus */}
      {isLive && rows.length > 0 ? (
        <div
          className={cx(s['slider'], onZoom !== undefined && s['is-zoomable'])}
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={1}
          aria-valuemax={rows.length}
          aria-valuenow={at === -1 ? rows.length : at + 1}
          aria-valuetext={sayOf()}
          onPointerDown={(event) => {
            const start = placeAt(event);
            if (start === undefined) return;
            // A finger reads the numbers with one drag. To zoom, there is the choice of the period
            if (event.pointerType !== 'touch' && event.button === 0 && onZoom !== undefined) {
              dragRef.current = { x: event.clientX, time: start, isFar: false };
              // So that a drag may leave the plot
              if (event.currentTarget instanceof Element)
                event.currentTarget.setPointerCapture(event.pointerId);
            }
            setMarked(null);
            show(start);
          }}
          onPointerMove={(event) => {
            const place = placeAt(event);
            if (place === undefined) return;
            const drag = dragRef.current;
            if (drag !== null) {
              drag.isFar ||= Math.abs(event.clientX - drag.x) >= CLICK;
              if (drag.isFar) setMarked({ from: drag.time, to: place });
            }
            show(place);
          }}
          onPointerUp={(event) => {
            const [drag, place] = [dragRef.current, placeAt(event)];
            dragRef.current = null;
            if (drag?.isFar === true && place !== undefined) zoom({ from: drag.time, to: place });
          }}
          onPointerCancel={() => {
            dragRef.current = null;
            setMarked(null);
          }}
          onPointerLeave={(event) => {
            // A tap leaves at once, and its numbers stay to be read
            if (event.pointerType !== 'touch' && dragRef.current === null) show(null);
          }}
          onBlur={() => {
            setMarked(null);
            show(null);
          }}
          onKeyDown={(event) => {
            if (event.ctrlKey || event.metaKey || event.altKey) return;
            if (event.key === 'Escape' && isOpen) {
              // It is for the chart, not for the dialog that the chart may be in
              event.preventDefault();
              event.stopPropagation();
              dragRef.current = null;
              setMarked(null);
              show(null);
              return;
            }
            if (event.key === 'Enter' && marked !== null) {
              event.preventDefault();
              zoom(marked);
              return;
            }
            const from = at === -1 ? rows.length - 1 : at;
            const next = rowAfter(event.key, from, rows.length);
            // The first key shows the last row, and does not already leave it
            const target =
              next === undefined ? undefined : rows[at === -1 && next !== 0 ? from : next];
            if (target === undefined) return;
            event.preventDefault();
            show(target.time);
            if (event.shiftKey && onZoom !== undefined)
              setMarked({ from: marked?.from ?? rows[from]?.time ?? target.time, to: target.time });
            else setMarked(null);
          }}
        />
      ) : null}
      {area === null ? null : (
        <span
          className={s['marked']}
          aria-hidden="true"
          style={{
            left: `${placeOf(across, area.from)}%`,
            right: `${100 - placeOf(across, area.to)}%`,
          }}
        />
      )}
      {row === undefined ? null : (
        <div className={s['now']} aria-hidden="true" style={{ left: `${left}%` }}>
          {shown.map(({ key, index }) => {
            const part = parts[index] ?? null;
            // Outside the axis there is no line to put it on
            return part === null || part.to < up.min || part.to > up.max ? null : (
              <span
                key={key}
                className={s['dot']}
                style={styleOf({
                  bottom: `${placeOf(up, part.to)}%`,
                  '--mark': colors[index] ?? '',
                })}
              />
            );
          })}
        </div>
      )}
      {row === undefined || time === null ? null : (
        <TimeTip
          {...{ left, happened, colors, textOf }}
          time={writeTime(row.time)}
          series={shown}
        />
      )}
    </>
  );

  /** The time and its numbers in one sentence. Before a key was pressed, those of the last row. */
  function sayOf(): string {
    const said = row ?? rows.at(-1);
    if (said === undefined) return '';
    if (area !== null) return words.chartMarked(writeTime(area.from), writeTime(area.to));
    return [
      writeTime(said.time),
      ...happened.map(({ label: name }) => name),
      ...series.flatMap(({ label: name }, index) =>
        isShown(index) ? [`${name} ${textOf(said.values[index] ?? null)}`] : [],
      ),
    ].join(', ');
  }
}
