/** The rows of a time series chart: which are in its period, what is drawn of them, and what is said of all. */
import { leastOf, mostOf, stackOf, valueOf, type ChartRow, type Part } from '../shared/data';
import { timeIn } from './times';
import type { TimeStat } from './timeSeriesProps';

export type TimeRow = {
  time: number;
  /** In the order of the series. */
  values: (number | null)[];
};

const CHART = 'TimeSeriesChart';

/** The rows by their time, whatever their order was. A row without a time has no place. */
export function timeRowsOf(
  data: readonly ChartRow[],
  x: string,
  series: readonly { key: string }[],
): TimeRow[] {
  const rows = data.flatMap((row): TimeRow[] => {
    const time = timeIn(CHART, row[x]);
    return time === null ? [] : [{ time, values: series.map(({ key }) => valueOf(row, key)) }];
  });
  const isSorted = rows.every(({ time }, at) => at === 0 || time >= (rows[at - 1]?.time ?? time));
  return isSorted ? rows : rows.toSorted((a, b) => a.time - b.time);
}

/** The time of a prop, or `other` when there is none. */
export const endOf = (text: string | undefined, other: number): number =>
  timeIn(CHART, text) ?? other;

/** The first row that is not before `time`; the number of rows when all are. */
export function firstFrom(rows: readonly { time: number }[], time: number): number {
  let [low, high] = [0, rows.length];
  // oxlint-disable-next-line no-restricted-syntax -- 半分ずつ探す。ポインターが動くたびに呼ばれる
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if ((rows[middle]?.time ?? Infinity) < time) low = middle + 1;
    else high = middle;
  }
  return low;
}

/** The place of the row nearest to `time`, or -1 without any. */
export function nearestRow(rows: readonly { time: number }[], time: number): number {
  const after = firstFrom(rows, time);
  const [before, next] = [rows[after - 1], rows[after]];
  if (before === undefined) return next === undefined ? -1 : after;
  if (next === undefined) return after - 1;
  return time - before.time <= next.time - time ? after - 1 : after;
}

/** Each number from zero, or on top of the series before it. */
export const partsOf = (row: TimeRow, isStacked: boolean): (Part | null)[] =>
  isStacked ? stackOf(row.values) : row.values.map((to) => (to === null ? null : { from: 0, to }));

/** About two pixels of a wide plot: more than four points in each cannot be told apart. */
const BUCKETS = 500;

/**
 * Which of the rows a line needs to look the same: of each narrow part of the time the first, the
 * last, the smallest and the largest, so that a peak of a single row is never lost. A gap stays one.
 */
export function keptRows(
  rows: readonly { time: number }[],
  valueAt: (row: number) => number | null,
): number[] {
  const [first, last] = [rows[0]?.time ?? 0, rows.at(-1)?.time ?? 0];
  if (rows.length <= BUCKETS * 4) return rows.map((_, at) => at);
  const width = Math.max(1, (last - first) / BUCKETS);
  type Bucket = {
    id: number;
    start: number;
    end: number;
    least: number;
    most: number;
    gap: number;
  };
  const buckets: Bucket[] = [];
  rows.forEach(({ time }, at) => {
    const id = Math.floor((time - first) / width);
    const value = valueAt(at);
    let bucket = buckets.at(-1);
    if (bucket?.id !== id) {
      bucket = { id, start: at, end: at, least: -1, most: -1, gap: -1 };
      buckets.push(bucket);
    }
    bucket.end = at;
    if (value === null) {
      bucket.gap = at;
      return;
    }
    if (bucket.least === -1 || value < (valueAt(bucket.least) ?? Infinity)) bucket.least = at;
    if (bucket.most === -1 || value > (valueAt(bucket.most) ?? -Infinity)) bucket.most = at;
  });
  return buckets.flatMap(({ start, end, least, most, gap }) =>
    [...new Set([start, least, most, gap, end])]
      .filter((at) => at !== -1)
      .toSorted((a, b) => a - b),
  );
}

/** The least time between two rows: how wide a bar can be. */
export const stepOfRows = (rows: readonly { time: number }[]): number =>
  rows.reduce((least, { time }, at) => {
    const away = at === 0 ? 0 : time - (rows[at - 1]?.time ?? time);
    return away > 0 ? Math.min(least, away) : least;
  }, Infinity);

/** A mean has more digits than what was measured: three that count are enough, and all before the point. */
const tidy = (mean: number): number =>
  Math.abs(mean) >= 100 ? Math.round(mean) : Number(mean.toPrecision(3));

/** What is said of all numbers of a series. `null` when it has none. */
export function statOf(rows: readonly TimeRow[], series: number, stat: TimeStat): number | null {
  const values = rows.flatMap(({ values: all }) => all[series] ?? []);
  if (values.length === 0) return null;
  if (stat === 'min') return leastOf(values);
  if (stat === 'max') return mostOf(values);
  if (stat === 'mean') return tidy(values.reduce((sum, value) => sum + value, 0) / values.length);
  return values.at(-1) ?? null;
}
