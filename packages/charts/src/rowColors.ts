/** Single bars with a color of their own, and what the colors mean. */
import {
  CHART_COLORS,
  colorOf,
  colorsOf,
  valueOf,
  type ChartColor,
  type ChartRow,
  type ChartSeries,
} from './data';

/** A row holds anything. What is no color leaves the color of the series. */
function isColor(value: unknown): value is ChartColor {
  if (typeof value === 'string') return value !== '';
  if (typeof value === 'number')
    return Number.isInteger(value) && value >= 1 && value <= CHART_COLORS;
  return typeof value === 'object' && value !== null && 'light' in value && 'dark' in value;
}

const ownOf = (row: ChartRow, { rowColor, shape }: ChartSeries): string | undefined => {
  const color = rowColor === undefined || shape === 'line' ? undefined : row[rowColor];
  return isColor(color) ? colorOf(color, 0) : undefined;
};

/** The colors of the bars that have one of their own, in the order of the series. */
export const rowColorsOf = (
  data: readonly ChartRow[],
  series: readonly ChartSeries[],
): (string | undefined)[][] => data.map((row) => series.map((one) => ownOf(row, one)));

/** What the color of a bar means, when the series says it. Else empty. */
export function colorNameOf(series: ChartSeries, color: string | undefined): string {
  if (color === undefined) return '';
  return series.rowColors?.find((one) => colorOf(one.color, 0) === color)?.label ?? '';
}

export type LegendEntry = {
  /** Its series, from 0. */
  at: number;
  label: string;
  color: string;
  /** Left out for the color of the series itself. */
  isOwn?: true;
};

/** Whether each bar of a series has a color with a name: then no bar has the color of the series. */
const isAllNamed = (data: readonly ChartRow[], series: ChartSeries): boolean => {
  const rows = data.filter((row) => valueOf(row, series.key) !== null);
  return rows.length > 0 && rows.every((row) => colorNameOf(series, ownOf(row, series)) !== '');
};

/** The names of the legend: each series, and after it the colors that it gives a name to. */
export function legendOf(
  data: readonly ChartRow[],
  series: readonly ChartSeries[],
  hasRowColors: boolean,
): LegendEntry[] {
  const colors = colorsOf(series);
  return series.flatMap((one, at): LegendEntry[] => {
    const own = { at, label: one.label, color: colors[at] ?? '' };
    if (!hasRowColors || one.rowColors === undefined || one.shape === 'line') return [own];
    const named = one.rowColors.map(({ color, label }): LegendEntry => ({
      at,
      label,
      color: colorOf(color, 0),
      isOwn: true,
    }));
    return isAllNamed(data, one) ? named : [own, ...named];
  });
}
