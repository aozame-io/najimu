/**
 * The rows of an event timeline: one for each hour, day or week in which something happened, and one for all
 * the empty ones between two of them. Times are texts as in ./scheduleTimes.ts: `2026-12-22T09:30`, or a
 * whole day, `2026-12-22`.
 */
import { MS_A_DAY, type Weekday } from '#ui/internal';

export type EventUnit = 'hour' | 'day' | 'week';

type Moment = { at: string };
/** What went on for a while. Without an end it still goes on. */
type Lasting = { start: string; end?: string | undefined; tone?: string | undefined };

/** As much of a period as is in one row. `from` and `to` are parts of the height of the row, 0 to 1 from its top. */
export type Band<P> = {
  period: P;
  lane: number;
  from: number;
  to: number;
  begins: boolean;
  ends: boolean;
};

/** The hours, days or weeks from `start` until `end`, counted from 1970. An empty stretch has no events. */
export type EventRow<E, P> = {
  start: number;
  end: number;
  isEmpty: boolean;
  events: E[];
  bands: Band<P>[];
};

const UNIT_MS: Record<EventUnit, number> = {
  hour: 3_600_000,
  day: MS_A_DAY,
  week: 7 * MS_A_DAY,
};
/** 1970 began on a Thursday. */
const FIRST_WEEKDAY = 4;

/** What a row stands for: how long it is, and when the first one after 1970 began, in milliseconds. */
export type Slots = { unit: EventUnit; size: number; origin: number };

/** `weekStart` is for weeks alone: the day they begin with, 0 for Sunday. */
export const slotsOf = (unit: EventUnit, weekStart: Weekday = 0): Slots => ({
  unit,
  size: UNIT_MS[unit],
  origin: unit === 'week' ? ((weekStart - FIRST_WEEKDAY + 7) % 7) * MS_A_DAY : 0,
});

const isWholeDay = (at: string): boolean => !at.includes('T');

/** A time in milliseconds as if it was one in UTC, so that every day has 24 hours. NaN if it is none. */
export const msOf = (at: string): number => Date.parse(isWholeDay(at) ? `${at}T00:00Z` : `${at}Z`);

/** The start of an hour, day or week, for `Intl` with `timeZone: 'UTC'`. */
export const startOf = (slot: number, { size, origin }: Slots): Date =>
  new Date(slot * size + origin);

/** Where a period ends, in milliseconds. A whole day is over at its end. */
function endOf({ start, end }: Lasting): number {
  if (end === undefined) return Infinity;
  const ms = msOf(end) + (isWholeDay(end) ? MS_A_DAY : 0);
  return Math.max(ms, msOf(start));
}

type Stretch<P> = {
  period: P;
  from: number;
  to: number;
  first: number;
  last: number;
  lane: number;
};

/** The least of a row that a band takes, however short its period is: 4px of 32px. */
export const SHORTEST = 1 / 8;

/** What a period without a `tone` has. */
export const PERIOD_TONE = 'danger';

/** From where to where a band can be drawn: a very short one is larger than its period, within its rows. */
const drawnFrom = ({ from, to, first }: Omit<Stretch<unknown>, 'lane'>): number =>
  Math.max(first, Math.min(from, to - SHORTEST, first + 1 - SHORTEST));
const drawnTo = ({ from, to, last }: Omit<Stretch<unknown>, 'lane'>): number =>
  Math.min(last + 1, Math.max(to, from + SHORTEST, last + SHORTEST));

/** The period that was put into a lane last. */
type Lane = { to: number; drawnTo: number; tone: string };

/**
 * The periods by their start, each in the first lane where none goes on at the same time. Short ones
 * close to each other may touch there and look like one. Those of another tone may not: one would
 * hide what the other says.
 */
function stretchesOf<P extends Lasting>(
  periods: readonly P[],
  placeOf: (ms: number) => number,
): Stretch<P>[] {
  const lanes: Lane[] = [];
  return periods
    .map((period) => ({ period, from: placeOf(msOf(period.start)), to: placeOf(endOf(period)) }))
    .filter(({ from, to }) => !Number.isNaN(from + to))
    .toSorted((a, b) => a.from - b.from || a.to - b.to)
    .map(({ period, from, to }) => {
      const first = Math.floor(from);
      const last = Math.max(first, Math.ceil(to) - 1);
      const stretch = { period, from, to, first, last };
      const tone = period.tone ?? PERIOD_TONE;
      const free = lanes.findIndex(
        (before) =>
          before.to <= from && (before.tone === tone || before.drawnTo <= drawnFrom(stretch)),
      );
      const lane = free === -1 ? lanes.length : free;
      lanes[lane] = { to, drawnTo: drawnTo(stretch), tone };
      return { period, from, to, first, last, lane };
    });
}

export type EventRowsOptions = {
  unit: EventUnit;
  /** The day a week begins with, 0 for Sunday. */
  weekStart?: Weekday | undefined;
  /** The last row and the last event of each row come first. */
  newestFirst?: boolean | undefined;
  /** The first and the last time to show, even if nothing happened then. */
  from?: string | undefined;
  to?: string | undefined;
};

export function eventRows<E extends Moment, P extends Lasting>(
  events: readonly E[],
  periods: readonly P[],
  { unit, weekStart, newestFirst = false, from, to }: EventRowsOptions,
): EventRow<E, P>[] {
  const { size, origin } = slotsOf(unit, weekStart);
  const placeOf = (ms: number): number => (ms - origin) / size;
  const stretches = stretchesOf(periods, placeOf);
  const bySlot = new Map<number, { ms: number; event: E }[]>();
  events.forEach((event) => {
    const ms = msOf(event.at);
    if (Number.isNaN(ms)) return;
    const slot = Math.floor(placeOf(ms));
    const same = bySlot.get(slot);
    if (same === undefined) bySlot.set(slot, [{ ms, event }]);
    else same.push({ ms, event });
  });

  // A row of its own too where a period begins or ends: an empty stretch is in it as a whole or not at all
  const busy = new Set(bySlot.keys());
  stretches.forEach(({ first, last }) => {
    busy.add(first);
    if (last !== Infinity) busy.add(last);
  });
  const known = [...busy].toSorted((a, b) => a - b);
  const edge = (at: string | undefined, other: number | undefined): number | undefined => {
    const ms = at === undefined ? Number.NaN : msOf(at);
    return Number.isNaN(ms) ? other : Math.floor(placeOf(ms));
  };
  const begin = edge(from, known[0]);
  const finish = edge(to, known.at(-1));
  if (begin === undefined || finish === undefined) return [];

  const bandsOf = (slot: number): Band<P>[] =>
    stretches
      .filter(({ first, last }) => first <= slot && slot <= last)
      .map((stretch) => {
        const start = Math.max(0, stretch.from - slot);
        const end = Math.min(1, stretch.to - slot);
        return {
          period: stretch.period,
          lane: stretch.lane,
          // Time runs up the row where the newest is on top
          from: newestFirst ? 1 - end : start,
          to: newestFirst ? 1 - start : end,
          begins: stretch.first === slot,
          ends: stretch.last === slot,
        };
      });
  const emptyRow = (start: number, end: number): EventRow<E, P> => ({
    start,
    end,
    isEmpty: true,
    events: [],
    bands: bandsOf(start),
  });

  const rows: EventRow<E, P>[] = [];
  let next = begin;
  known.forEach((slot) => {
    if (slot < begin || slot > finish) return;
    if (slot > next) rows.push(emptyRow(next, slot));
    const here = (bySlot.get(slot) ?? []).toSorted((a, b) =>
      newestFirst ? b.ms - a.ms : a.ms - b.ms,
    );
    rows.push({
      start: slot,
      end: slot + 1,
      isEmpty: false,
      events: here.map(({ event }) => event),
      bands: bandsOf(slot),
    });
    next = slot + 1;
  });
  if (next <= finish) rows.push(emptyRow(next, finish + 1));
  return newestFirst ? rows.toReversed() : rows;
}

/** How many of the dots of a row are drawn. */
export const MOST_DOTS = 60;
const SIZES = { s: 0, m: 1, l: 2 };

/** The events a row draws, in their order. Where there are too many, the small ones and the last ones are left out. */
export function drawnOf<E extends { size?: keyof typeof SIZES | undefined }>(
  events: readonly E[],
): E[] {
  if (events.length <= MOST_DOTS) return [...events];
  const sizeOf = (index: number): number => SIZES[events[index]?.size ?? 's'];
  const kept = new Set(
    [...events.keys()].toSorted((a, b) => sizeOf(b) - sizeOf(a) || a - b).slice(0, MOST_DOTS),
  );
  return events.filter((_, index) => kept.has(index));
}
