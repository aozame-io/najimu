/**
 * An axis of days or times. A time is the text `2026-12-22T09:30`, as a clock on the wall shows it,
 * and a day `2026-12-22`: no time zone, as everywhere in Najimu. Inside they are milliseconds, as if
 * the clock were that of UTC, so that a server and every browser draw the same.
 */
import { roundStep, type Scale } from './scale';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
/** 1970 began on a Thursday; weeks have their line on a Monday. */
const MONDAY = 4 * DAY;

/** From one line to the next, while that is always as long. */
const STEPS = [
  ...[1, 5, 15, 30].map((count) => count * MINUTE),
  ...[1, 3, 6, 12].map((count) => count * HOUR),
  ...[1, 2, 7, 14].map((count) => count * DAY),
];
/** The same in months, for those longer than that. After these come years. */
const MONTHS = [1, 3, 6];
/** The most steps that an axis is divided into. */
const MOST = 6;

const TIME = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)?$/u;

/**
 * A row without a time is a gap. Anything else that is none is a mistake of the app, most often a
 * time with a zone: left out, its points would be missing and nobody would know.
 */
export function timeOf(value: unknown): number | null {
  if (value === undefined || value === null || value === '') return null;
  const text = typeof value === 'string' && TIME.test(value) ? value : '';
  const time = Date.parse(text.includes('T') ? `${text}Z` : text);
  if (Number.isNaN(time))
    throw new TypeError(
      `ScatterChart: an axis with \`time\` takes 2026-12-22 or 2026-12-22T09:30, without a time zone: ${JSON.stringify(value)}`,
    );
  return time;
}

const isDay = (time: number): boolean => time % DAY === 0;

type Lines = { first: number; last: number; at: (line: number) => number };

/** The lines around `from` and `to` that are `step` apart, by their number from 1970 on. */
function evenLines(from: number, to: number, step: number): Lines {
  const start = step >= 7 * DAY ? MONDAY : 0;
  const first = Math.floor((from - start) / step);
  return {
    first,
    last: Math.max(first + 1, Math.ceil((to - start) / step)),
    at: (line) => start + line * step,
  };
}

const monthOf = (time: number): number => {
  const date = new Date(time);
  return (date.getUTCFullYear() - 1970) * 12 + date.getUTCMonth();
};

/** The same on the first days of months. */
function monthLines(from: number, to: number, step: number): Lines {
  const at = (line: number): number => Date.UTC(1970, line * step, 1);
  const first = Math.floor(monthOf(from) / step);
  const last = Math.floor(monthOf(to) / step);
  return { first, last: Math.max(first + 1, at(last) < to ? last + 1 : last), at };
}

/**
 * An axis that holds these times and both ends, with lines at round times: whole hours, midnights,
 * Mondays, first days of a month or of a year. Between days alone there are no lines at hours.
 */
export function timeScaleOf(
  values: readonly (number | null)[],
  ends: { min?: string | undefined; max?: string | undefined } = {},
): Scale {
  const used = values.filter((value) => value !== null);
  const [min, max] = [timeOf(ends.min), timeOf(ends.max)];
  const all = [...used, min, max].filter((value) => value !== null);
  if (all.length === 0) return { min: 0, max: 1, ticks: [] };
  const from = min ?? all.reduce((least, value) => Math.min(least, value));
  const last = max ?? all.reduce((most, value) => Math.max(most, value));
  const isOne = last <= from;
  const [low, high] = isOne ? [Math.floor(from / DAY) * DAY, from + 1] : [from, last];
  const isInDays = all.every(isDay);
  const years = (high - low) / (365 * DAY);
  const lines =
    [
      ...STEPS.filter((step) => !isInDays || step >= DAY).map((step) => evenLines(low, high, step)),
      ...MONTHS.map((step) => monthLines(low, high, step)),
    ].find((some) => some.last - some.first <= MOST) ?? // Longer than that: years
    monthLines(low, high, 12 * Math.max(1, roundStep(years / (MOST - 1))));
  const ticks = Array.from({ length: lines.last - lines.first + 1 }, (_, index) =>
    lines.at(lines.first + index),
  );
  return { min: ticks[0] ?? low, max: ticks.at(-1) ?? high, ticks };
}

export type TimeFormat = Omit<Intl.DateTimeFormatOptions, 'timeZone'>;

const formatOf = (locale: string, format: TimeFormat): ((time: number) => string) => {
  const times = new Intl.DateTimeFormat(locale, { ...format, timeZone: 'UTC' });
  return (time) => times.format(time);
};

const DATE = { year: 'numeric', month: 'short', day: 'numeric' } as const;
const CLOCK = { hour: 'numeric', minute: '2-digit' } as const;

/** Writes a time beside its point and in the table: in full, and only the days where all are days. */
export const timeWriterOf = (
  locale: string,
  format: TimeFormat | undefined,
  values: readonly (number | null)[],
): ((time: number) => string) =>
  formatOf(
    locale,
    format ?? (values.every((time) => time === null || isDay(time)) ? DATE : { ...DATE, ...CLOCK }),
  );

/** Writes the lines of the axis, as short as they can be told apart. */
export function timeAxisWriterOf(locale: string, { ticks }: Scale): (time: number) => string {
  const step = (ticks[1] ?? 0) - (ticks[0] ?? 0);
  if (step >= 365 * DAY) return formatOf(locale, { year: 'numeric' });
  if (step >= 28 * DAY) return formatOf(locale, { year: 'numeric', month: 'short' });
  const day = formatOf(locale, { month: 'short', day: 'numeric' });
  const clock = formatOf(locale, CLOCK);
  // Where a new day begins, the day says more than its midnight
  return (time) => (isDay(time) ? day(time) : clock(time));
}
