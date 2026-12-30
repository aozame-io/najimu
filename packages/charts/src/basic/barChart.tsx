/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useLocale } from '#core';

import { cx, markOf, styleOf } from '../shared/cx';
import {
  axisOf,
  colorsOf,
  fromZero,
  partOf,
  stackOf,
  valuesOf,
  writerOf,
  type ChartFormat,
  type Part,
} from '../shared/data';
import { Frame, type ChartProps } from '../shared/frame';
import { Dots, Lines } from '../shared/lines';
import { rowColorsOf } from '../shared/rowColors';
import { placeOf, type Scale } from '../shared/scale';

import s from '../shared/chart.module.css';

export type BarChartProps = ChartProps & {
  /**
   * The series of a row on top of each other, as parts of one bar, instead of side by side. With
   * `share` every bar is as high, and its parts are shares of the whole: `min`, `max` and `marks` are
   * shares then too, such as `0.5`.
   */
  stacked?: boolean | 'share';
};

/** The space between the parts of a stack: the surface shows through, whatever its color. */
const GAP = 2;

const SHARE: ChartFormat = { style: 'percent', maximumFractionDigits: 0 };

/** Each number as a share of its row. What is below zero is no part of a whole. */
function sharesOf(values: readonly (number | null)[]): (number | null)[] {
  const sum = values.reduce<number>((all, value) => all + partOf(value ?? 0), 0);
  return values.map((value) => (value === null || sum === 0 ? null : partOf(value) / sum));
}

/** Where a part is drawn, from the bottom of the plot. A part that stands on another leaves the gap. */
function boxOf(scale: Scale, part: Part, isOnAnother: boolean) {
  const [from, to] = [placeOf(scale, part.from), placeOf(scale, part.to)];
  const [bottom, size] = [Math.min(from, to), Number(Math.abs(to - from).toFixed(3))];
  if (!isOnAnother) return { bottom: `${bottom}%`, height: `${size}%` };
  const isUp = to >= from;
  return {
    bottom: isUp ? `calc(${bottom}% + ${GAP}px)` : `${bottom}%`,
    // A part thinner than the gap has a height below zero, which CSS draws as none
    height: `calc(${size}% - ${GAP}px)`,
  };
}

/**
 * Amounts side by side, one group of bars for each row of `data`: sales by month, people by team.
 * With `stacked`, the series of a row are parts of one bar, and its height is their sum, or the whole
 * for `share`. A series with `shape: 'line'` is a line over the bars.
 *
 * The numbers show when the pointer is on a group. They are always in the table below, which is also
 * what screen readers get.
 */
export function BarChart({ stacked = false, min, max, ...props }: BarChartProps) {
  const { data, series } = props;
  const writeShare = writerOf(useLocale(props.locale), SHARE);
  const isShare = stacked === 'share';
  const isStack = stacked !== false;
  const isLine = (at: number): boolean => series[at]?.shape === 'line';
  const hasLines = series.some((_, at) => isLine(at));
  const values = valuesOf(data, series);
  // A line is no bar, and no part of a stack or of a whole
  const bars = hasLines
    ? values.map((row) => row.map((value, at) => (isLine(at) ? null : value)))
    : values;
  const shares = isShare ? bars.map(sharesOf) : [];
  const rows = (isShare ? shares : bars).map((row) => (isStack ? stackOf(row) : fromZero(row)));
  const lineParts = hasLines
    ? values.map((row) => fromZero(row.filter((_, at) => isLine(at))))
    : [];
  const scale = axisOf([...rows, ...lineParts], {
    min,
    max: max ?? (isShare ? 1 : undefined),
    marks: props.marks,
  });
  // The part of a stack that is farthest from zero has the round end
  const isEnd = (parts: readonly (Part | null)[], at: number): boolean => {
    const part = parts[at];
    if (part === null || part === undefined || part.to === part.from) return false;
    if (!isStack) return true;
    const isUp = part.to > part.from;
    return !parts.some(
      (other, index) =>
        index !== at &&
        other !== null &&
        other.to !== other.from &&
        (isUp ? other.to > part.to : other.to < part.to),
    );
  };
  const colors = colorsOf(series);
  const own = rowColorsOf(data, series);
  const bar = (parts: readonly (Part | null)[], at: number, row: number) => {
    const part = parts[at];
    if (part === null || part === undefined || part.to === part.from) return null;
    const isUp = part.to > part.from;
    const color = own[row]?.[at];
    return (
      <span
        key={series[at]?.key}
        className={cx(s['bar'], isEnd(parts, at) && (isUp ? s['is-up'] : s['is-down']))}
        style={styleOf({
          ...boxOf(scale, part, isStack && part.from !== 0),
          ...(color === undefined ? markOf(colors[at] ?? '', at) : { '--mark': color }),
        })}
      />
    );
  };
  const lines = { values, series, colors, scale, isLine };
  return (
    <Frame
      {...props}
      scale={scale}
      mark="bar"
      axisFormat={isShare ? SHARE : undefined}
      formatOf={(at) => (isShare && isLine(at) ? SHARE : undefined)}
      over={hasLines ? <Lines {...lines} isOverBars /> : undefined}
      noteOf={(row, at) => {
        const share = shares[row]?.[at] ?? null;
        return share === null ? '' : writeShare(share);
      }}
      renderColumn={(row) => {
        const parts = rows[row] ?? [];
        return (
          <>
            <div className={s['bars']}>
              {isStack ? (
                <span>{parts.map((_, at) => bar(parts, at, row))}</span>
              ) : (
                parts.map((_, at) =>
                  isLine(at) ? null : <span key={series[at]?.key}>{bar(parts, at, row)}</span>,
                )
              )}
            </div>
            {hasLines ? <Dots {...lines} row={row} /> : null}
          </>
        );
      }}
    />
  );
}
