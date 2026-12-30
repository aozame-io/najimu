/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useMemo, type ReactNode } from '#jsx';
import { useLocale } from '#ui';
import { cx, useKept, weekStartOf, type Tone, type Weekday } from '#ui/internal';

import { eventRows, slotsOf, startOf, type EventUnit } from './eventRows';
import { EventTimelineRow, Mark, type Row } from './eventTimelineRow';
import { eventTimes } from './eventTimes';

import s from './eventTimeline.module.css';

export type { EventUnit } from './eventRows';

export type TimelineEvent = {
  /** Tells the events apart. */
  id: string;
  /** When it happened, as a clock on the wall shows it: `2026-12-22T09:30`. A day alone has no time. */
  at: string;
  /** What happened, in a few words. */
  title: ReactNode;
  /** More about it, below the title. */
  detail?: ReactNode;
  /** The `key` of one of `kinds`: it gives the dot its color and shape. */
  kind?: string;
  /** How large the dot is. Say in `title` what makes it large: the size is for the eye. */
  size?: 's' | 'm' | 'l';
};

export type EventKind = {
  /** What is under `kind` in the events of this kind. */
  key: string;
  /** Its name, above the rows and at each event. */
  label: string;
  /** The color of its dots. */
  tone?: Tone;
  /** A filled dot or a ring, so that the color is not the only sign. */
  shape?: 'dot' | 'ring';
};

export type EventPeriod = {
  /** Tells the periods apart. */
  id: string;
  /** What went on: `Outage`. */
  label: string;
  /** When it began: `2026-12-22T09:40`, or a whole day, `2026-12-22`. */
  start: string;
  /** When it ended. A whole day is the last one it was on. Left out, it still goes on. */
  end?: string;
  /** The color of the band. Left out, `danger`. */
  tone?: Tone;
};

/** What a row stands for, and what is in it. */
export type EventSpan = {
  /** Its first moment, as a clock on the wall shows it: `2026-12-22T00:00`. */
  start: string;
  /** The moment it is over, which is the first one of the next: `2026-12-23T00:00`. */
  end: string;
  /** Its events, in the order they are shown. Empty where nothing happened. */
  events: readonly TimelineEvent[];
};

export type EventTimelineProps = {
  /** What the list is of, for screen readers: `Events of the server`. */
  label: string;
  /** What happened, in any order. */
  events: readonly TimelineEvent[];
  /** What a row stands for. A `week` is for events over many months. */
  unit?: EventUnit;
  /** With `unit="week"`, the day a week begins with, 0 for Sunday. Else as usual in the country. */
  weekStart?: Weekday;
  /** The last row on top, and the last event first in each row: for reading back from today. */
  newestFirst?: boolean;
  /**
   * A few words at the end of a row, such as `Red 9.4 h` or a `Badge`. Asked for each row, also for a
   * stretch in which nothing happened. Nothing to press: the row is a button itself.
   */
  note?: (span: EventSpan) => ReactNode;
  /**
   * Which rows are open at first, also in a page without a script. A number counts from the top, past
   * those in which nothing happened: with `newestFirst`, `1` is the newest. Or say it for each row.
   */
  open?: number | ((span: EventSpan) => boolean);
  /** The kinds of events, with their names, colors and shapes. */
  kinds?: readonly EventKind[];
  /** What went on for a while: a band beside the rows. */
  periods?: readonly EventPeriod[];
  /** The first time to show, even if nothing happened: `2026-12-22T00:00`. Left out, the first event or period. */
  from?: string;
  /** The last time to show. The hour or day it is in is still there. Left out, the last event or end of a period. */
  to?: string;
  /** Instead of the rows when there are none. */
  empty?: ReactNode;
};

const NO_KINDS: readonly EventKind[] = [];
const NO_PERIODS: readonly EventPeriod[] = [];

/** All that shows of a row, open or not. */
const shownOf = ({ start, end, isEmpty, events, bands }: Row): unknown[] =>
  [
    [start, end, isEmpty, events.length],
    ...events.map(({ id, at, title, detail, kind, size }) => [id, at, title, detail, kind, size]),
    ...bands.map(({ period: { id, label, start: first, end: last, tone }, ...band }) => [
      ...Object.values(band),
      id,
      label,
      first,
      last,
      tone,
    ]),
  ].flat();

/** Many events, one row for each hour, day or week: dots side by side, and bands for what went on meanwhile. */
export function EventTimeline({
  label,
  events,
  unit = 'hour',
  weekStart: givenStart,
  newestFirst = false,
  note,
  open = 0,
  kinds = NO_KINDS,
  periods = NO_PERIODS,
  from,
  to,
  empty,
}: EventTimelineProps) {
  const locale = useLocale(undefined);
  const weekStart = givenStart ?? weekStartOf(locale);
  const rows = useMemo(
    () => eventRows(events, periods, { unit, weekStart, newestFirst, from, to }),
    [events, periods, unit, weekStart, newestFirst, from, to],
  );
  const slots = useMemo(() => slotsOf(unit, weekStart), [unit, weekStart]);
  const yearOf = (slot: number | undefined): number => startOf(slot ?? 0, slots).getUTCFullYear();
  const withYear = yearOf(rows[0]?.start) !== yearOf(rows.at(-1)?.start);
  const times = useMemo(() => eventTimes(locale, slots, withYear), [locale, slots, withYear]);
  const kept = useKept();

  if (rows.length === 0) return empty === undefined ? null : <>{empty}</>;
  const lanes = Math.max(0, ...rows.flatMap((row) => row.bands.map((band) => band.lane + 1)));
  const byKey = new Map(kinds.map((kind) => [kind.key, kind]));
  /** The day above the first of its hours. An empty stretch over several days names them itself. */
  const dayOf = (row: Row | undefined): string | undefined => {
    if (unit !== 'hour' || row === undefined) return undefined;
    const day = times.dateOf(row.start);
    return day === times.dateOf(row.end - 1) ? day : undefined;
  };

  /** `2026-12-22T00:00` */
  const wallOf = (slot: number): string => startOf(slot, slots).toISOString().slice(0, 16);

  const spanOf = ({ start, end, events: inRow }: Row): EventSpan => ({
    start: wallOf(start),
    end: wallOf(end),
    events: inRow,
  });
  const opened = new Set(
    rows
      .filter((row) => row.events.length > 0)
      .filter((row, i) => (typeof open === 'number' ? i < open : open(spanOf(row)))),
  );

  const marks = kinds.flatMap(({ key, label: name, tone, shape }) => [key, name, tone, shape]);

  return (
    <div className={cx(s['timeline'], unit === 'week' && s['is-weeks'])}>
      {kinds.length > 0 && (
        <ul className={s['legend']}>
          {kinds.map((kind) => (
            <li className={s['entry']} key={kind.key}>
              <Mark kind={kind} size="m" />
              {kind.label}
            </li>
          ))}
        </ul>
      )}
      <ol className={s['rows']} aria-label={label}>
        {rows.map((row, i) => {
          const day = dayOf(row);
          const date = day === dayOf(rows[i - 1]) ? undefined : day;
          const end = note?.(spanOf(row));
          const look = [times, lanes, newestFirst, date, end, ...marks, ...shownOf(row)];
          return kept(`${unit}-${String(row.start)}`, look, () => (
            <EventTimelineRow
              row={row}
              lanes={lanes}
              date={date}
              kindOf={(event) => byKey.get(event.kind ?? '')}
              times={times}
              newestFirst={newestFirst}
              note={end}
              open={opened.has(row)}
            />
          ));
        })}
      </ol>
    </div>
  );
}
