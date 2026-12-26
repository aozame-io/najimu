/** Spans of time that a dashboard shows: the last hour, or from one time to another. */

/**
 * The last while, up to now, as a duration of ISO 8601: `{ last: 'PT1H' }`, `{ last: 'P7D' }`. Or a
 * fixed span, as a clock on the wall shows it: `{ from: '2026-12-22T09:00', to: '2026-12-22T10:30' }`.
 */
export type TimeRange =
  | { last: string; from?: never; to?: never }
  | { from: string; to: string; last?: never };

/** A span with both of its ends. */
export type FixedRange = { from: string; to: string };

type Unit = 'week' | 'day' | 'hour' | 'minute' | 'second';
export type DurationPart = { value: number; unit: Unit };

const DURATION =
  /^P(?=.)(?:(?<week>\d+)W)?(?:(?<day>\d+)D)?(?:T(?=.)(?:(?<hour>\d+)H)?(?:(?<minute>\d+)M)?(?:(?<second>\d+)S)?)?$/u;

const UNITS: readonly Unit[] = ['week', 'day', 'hour', 'minute', 'second'];
const MS: Record<Unit, number> = {
  week: 604_800_000,
  day: 86_400_000,
  hour: 3_600_000,
  minute: 60_000,
  second: 1000,
};

/** What a duration is made of. Months and years throw: how long they are depends on when. */
export function durationParts(duration: string): DurationPart[] {
  const groups = DURATION.exec(duration)?.groups;
  if (groups === undefined)
    throw new TypeError(
      `"${duration}" is not a duration of weeks, days, hours, minutes and seconds, such as "PT15M" or "P7D".`,
    );
  return UNITS.flatMap((unit) => {
    const value = Number(groups[unit] ?? 0);
    return value === 0 ? [] : [{ value, unit }];
  });
}

export const durationMs = (duration: string): number =>
  durationParts(duration).reduce((all, { value, unit }) => all + value * MS[unit], 0);

/** `2026-12-22T09:30:15`, as a clock on the wall shows a moment, here or in another time zone. */
export function wallTime(moment: Date, timeZone?: string): string {
  const parts = new Intl.DateTimeFormat('en-u-ca-gregory-nu-latn', {
    ...(timeZone === undefined ? {} : { timeZone }),
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(moment);
  const of = (type: string): string => parts.find((part) => part.type === type)?.value ?? '';
  return `${of('year').padStart(4, '0')}-${of('month')}-${of('day')}T${of('hour')}:${of('minute')}:${of('second')}`;
}

/**
 * Both ends of a span, for the charts and for what is asked of the server. The last hour ends `now`.
 * With a `timeZone` such as `Asia/Tokyo` the times are those there, else those of the browser.
 */
export function timeRangeOf(
  range: TimeRange,
  { now = new Date(), timeZone }: { now?: Date; timeZone?: string } = {},
): FixedRange {
  if (range.last === undefined) return { from: range.from, to: range.to };
  const start = new Date(now.getTime() - durationMs(range.last));
  return { from: wallTime(start, timeZone), to: wallTime(now, timeZone) };
}

/** Counted as if every day had 24 hours: the times have no zone. */
const asMs = (wall: string): number => {
  const hasTime = wall.includes('T');
  const time = Date.parse(`${hasTime ? wall : `${wall}T00:00`}Z`);
  if (Number.isNaN(time))
    throw new TypeError(`"${wall}" is not a time without a zone, such as "2026-12-22T09:30".`);
  return time;
};

export const lengthOf = ({ from, to }: FixedRange): number => asMs(to) - asMs(from);

const wallOf = (ms: number): string => new Date(ms).toISOString().slice(0, 19);

/** The span as long as this one that is right before it, or after it. */
export function besideRange(range: FixedRange, side: -1 | 1): FixedRange {
  const step = lengthOf(range) * side;
  return { from: wallOf(asMs(range.from) + step), to: wallOf(asMs(range.to) + step) };
}

/** Twice as long, with the same middle, and not past `last`. */
export function widerRange(range: FixedRange, last: string): FixedRange {
  const half = lengthOf(range) / 2;
  const to = Math.min(asMs(range.to) + half, Math.max(asMs(last), asMs(range.to)));
  return { from: wallOf(to - 4 * half), to: wallOf(to) };
}

const isSameDay = (from: string, to: string): boolean => from.slice(0, 10) === to.slice(0, 10);

/** `Dec 22, 9:00 – 10:30 AM`, as short as the language has it. */
export function rangeText({ from, to }: FixedRange, locale: string, year: number): string {
  const [start, end] = [new Date(asMs(from)), new Date(asMs(to))];
  const isThisYear = start.getUTCFullYear() === year && end.getUTCFullYear() === year;
  const format = new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC',
    ...(isThisYear ? {} : { year: 'numeric' }),
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
  return isSameDay(from, to) || start <= end
    ? format.formatRange(start, end)
    : `${format.format(start)} – ${format.format(end)}`;
}

/** `15 minutes`, `1 day 12 hours`. */
export const durationText = (duration: string, locale: string): string =>
  durationParts(duration)
    .map(({ value, unit }) =>
      new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: 'long' }).format(value),
    )
    .join(' ');
