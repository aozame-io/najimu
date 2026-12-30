/** What the charts are given, and what they make of it before drawing. */
import { scaleOf, type Scale } from './scale';

/** One place on the horizontal axis: its name and its numbers, under keys of your choice. */
export type ChartRow = Readonly<Record<string, unknown>>;

/**
 * A color for a series: one of the eight chart colors by its number, or any CSS color, for both themes
 * or one for each.
 */
export type ChartColor = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | string | { light: string; dark: string };

export type ChartSeries = {
  /** The key of its numbers in each row of `data`. */
  key: string;
  /** Its name, for the legend, the hover and the table. */
  label: string;
  /** Left out, the series take the chart colors in order: the first is 1, the second 2. */
  color?: ChartColor;
  /**
   * In a bar chart, `line` draws it as a line over the bars, on the same axis: the mean of the last
   * days, or a plan. It is no part of a stack. With `stacked="share"` its numbers are shares, such as `0.5`.
   */
  shape?: 'bar' | 'line';
  /** For a line, a broken one: for what is not measured now, such as last month or a forecast. */
  dashed?: boolean;
  /**
   * The key of a few words about each of its numbers, such as `of 4 calls` beside a share. They show
   * after the number on hover and in the table. A row without them has only its number.
   */
  note?: string;
  /**
   * In a bar chart, the key of a color for single bars, such as a grey for the months of last year.
   * What it names is written as `color` is. A row without one has the color of the series. Say what
   * the color means in `rowColors`, in the name of the row or in a `note`.
   */
  rowColor?: string;
  /**
   * What each color of `rowColor` means, such as `{ color: 2, label: 'Late' }`. The words are in the
   * legend, and after the number on hover and in the table.
   */
  rowColors?: readonly { color: ChartColor; label: string }[];
};

/** A number that matters, as a line across the plot. */
export type ChartMark = {
  /** Where the line is, in the numbers of the axis. */
  value: number;
  /** What it is, written on the line: `Goal`. */
  label: string;
  /** Left out, the color of the text. */
  color?: ChartColor;
};

/** The marks that have a number. */
export const knownMarks = (marks: readonly ChartMark[] = []): ChartMark[] =>
  marks.filter(({ value }) => Number.isFinite(value));

/** One thing with one number, for the charts without an axis. */
export type ChartItem = {
  /** Its name. */
  label: string;
  /** Its number, which decides its size. */
  value: number;
  /** One of the eight chart colors by its number, or any CSS color. */
  color?: ChartColor;
};

/** How the numbers are written: options of `Intl.NumberFormat`, or your own function. */
export type ChartFormat = Intl.NumberFormatOptions | ((value: number) => string);

/** The chart colors there are. A ninth series starts again at the first: put the small ones together. */
export const CHART_COLORS = 8;

/**
 * The color of a chart that has only one: the main color of the app. There is nothing beside it to be
 * told from, which the eight colors are for.
 */
const SINGLE = 'var(--najimu-chart-single, var(--najimu-accent-mark))';

export const singleOf = (color: ChartColor | undefined): string =>
  color === undefined ? SINGLE : colorOf(color, 0);

/** The color of each series, in their order. */
export const colorsOf = (series: readonly { color?: ChartColor }[]): string[] =>
  series.map(({ color }, at) => (series.length === 1 ? singleOf(color) : colorOf(color, at)));

export function colorOf(color: ChartColor | undefined, index: number): string {
  if (color === undefined) return `var(--najimu-chart-${(index % CHART_COLORS) + 1})`;
  if (typeof color === 'number') return `var(--najimu-chart-${color})`;
  return typeof color === 'string' ? color : `light-dark(${color.light}, ${color.dark})`;
}

/** The number of a series in a row. Anything that is not a finite number is a gap. */
export function valueOf(row: ChartRow, key: string): number | null {
  const value = row[key];
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/** The name of a row, as text. */
export function nameOf(row: ChartRow, key: string): string {
  const value = row[key];
  return typeof value === 'string' || typeof value === 'number' ? String(value) : '';
}

/** The numbers of each row, in the order of the series. */
export const valuesOf = (
  data: readonly ChartRow[],
  series: readonly ChartSeries[],
): (number | null)[][] => data.map((row) => series.map(({ key }) => valueOf(row, key)));

/** The few words about each number, in the order of the series. Empty where there are none. */
export const notesOf = (data: readonly ChartRow[], series: readonly ChartSeries[]): string[][] =>
  data.map((row) => series.map(({ note }) => (note === undefined ? '' : nameOf(row, note))));

/** Where a part of a stack starts and ends, on the value axis. */
export type Part = { from: number; to: number };

/**
 * A row as one stack: what is above zero goes up in the order of the series, what is below goes down.
 * A gap has no part.
 */
export function stackOf(values: readonly (number | null)[]): (Part | null)[] {
  let [up, down] = [0, 0];
  return values.map((value) => {
    if (value === null) return null;
    const from = value < 0 ? down : up;
    const to = from + value;
    if (value < 0) down = to;
    else up = to;
    return { from, to };
  });
}

/** Each number as a bar of its own, from zero. */
export const fromZero = (values: readonly (number | null)[]): (Part | null)[] =>
  values.map((to) => (to === null ? null : { from: 0, to }));

/** The smallest of them, or `first`. Not `Math.min(...values)`: a call with very many arguments throws. */
export const leastOf = (values: readonly number[], first = Infinity): number =>
  values.reduce((least, value) => Math.min(least, value), first);

/** The largest of them, or `first`. */
export const mostOf = (values: readonly number[], first = -Infinity): number =>
  values.reduce((most, value) => Math.max(most, value), first);

type Ends = {
  min?: number | undefined;
  max?: number | undefined;
  marks?: readonly ChartMark[] | undefined;
};

/** The axis for these parts. It has zero on it unless `min` or `max` say otherwise. */
export function axisOf(rows: readonly (readonly (Part | null)[])[], ends: Ends = {}): Scale {
  const all = [
    ...rows.flat().flatMap((part) => (part === null ? [] : [part.from, part.to])),
    ...(ends.marks ?? []).map(({ value }) => value).filter((value) => Number.isFinite(value)),
  ];
  const low = ends.min ?? leastOf(all, 0);
  const high = ends.max ?? mostOf(all, 0);
  return scaleOf(low, Math.max(low, high));
}

/** A function that writes numbers in the way of `locale`. A function of your own is used as it is. */
export function writerOf(
  locale: string,
  format: ChartFormat | undefined,
): (value: number) => string {
  if (typeof format === 'function') return format;
  const numbers = new Intl.NumberFormat(locale, format);
  return (value) => numbers.format(value);
}

/** Writes a range the short way of the language: `60–80 ms`, and not the unit twice. */
export function rangeWriterOf(
  locale: string,
  format: ChartFormat | undefined,
): (from: number, to: number) => string {
  if (typeof format === 'function') return (from, to) => `${format(from)}–${format(to)}`;
  const numbers = new Intl.NumberFormat(locale, format);
  return (from, to) => numbers.formatRange(from, to);
}

/**
 * As `writerOf`, for the numbers along the axis: short (`20K`) once the axis reaches ten thousand, unless
 * the format says how itself.
 */
export function axisWriterOf(
  locale: string,
  format: ChartFormat | undefined,
  scale: Scale,
): (value: number) => string {
  const isLong = Math.max(Math.abs(scale.min), Math.abs(scale.max)) >= 10_000;
  if (typeof format === 'function' || format?.notation !== undefined || !isLong)
    return writerOf(locale, format);
  return writerOf(locale, { ...format, notation: 'compact' });
}

const wordIn = (words: Record<string, string>, locale: string): string =>
  words[locale.split('-')[0]?.toLowerCase() ?? ''] ?? words['en'] ?? '';

const TABLE: Record<string, string> = { en: 'Data table', ja: 'データの表', zh: '数据表' };

/** "Data table" in the language of `locale`: English, Japanese and Chinese are known. */
export const tableWordOf = (locale: string): string => wordIn(TABLE, locale);

const GROUP: Record<string, string> = { en: 'Group', ja: '種類', zh: '类别' };

/** "Group" in the language of `locale`, as for the table. */
export const groupWordOf = (locale: string): string => wordIn(GROUP, locale);

/** Which of `count` names are written under the axis: every one, or every second, third… */
export function namedEvery(count: number, most: number): number {
  return Math.max(1, Math.ceil(count / most));
}

/**
 * How many places on each side of a name near the end belong to it: it may be as wide as all of them, and
 * a wider one ends with the plot, or the page could be scrolled to the side. `null` for the names farther
 * from the end than `reach`, which have room enough.
 */
export function sideOf(at: number, count: number, reach: number): number | null {
  const after = count - 1 - at;
  return after < reach ? Math.min(at, after) : null;
}

/** With more long names than this below a narrow plot, there is no room to move the last one. */
const LOOSE = 4;

/**
 * The last name below a narrow plot, when it would end with the plot and run into the one before. It is
 * left out then: the names go on with the same distance, as where no row is under the last of them.
 */
export function crowdedOf(count: number, every: number, everyNarrow: number): number | null {
  const seen = Array.from({ length: count }, (_, at) => at).filter(
    (at) => at % every === 0 && at % everyNarrow === 0,
  );
  const last = seen.at(-1) ?? 0;
  const apart = seen[1] ?? count;
  const isCrowded = count / apart > LOOSE && (count - 1 - last) * 2 + 1 < apart;
  return isCrowded ? last : null;
}

/** A number that can be a share of a whole: what is below zero, or no number, is none of it. */
export const partOf = (value: number): number => (Number.isFinite(value) && value > 0 ? value : 0);

/** From the lightest to the strongest color of a heatmap. */
export const STEPS = 5;

/** The step of a value between the least and the largest, from 1 to `STEPS`. */
export function stepOf(value: number, low: number, high: number): number {
  if (high <= low) return STEPS;
  const at = Math.ceil(((value - low) / (high - low)) * STEPS);
  return Math.min(STEPS, Math.max(1, at));
}
