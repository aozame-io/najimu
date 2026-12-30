/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { cx, markOf, styleOf } from './cx';
import type { ChartSeries } from './data';
import { areasOf, linesOf, type Point } from './path';
import { placeOf, type Scale } from './scale';

import s from './chart.module.css';

type LinesProps = {
  /** The numbers by row and series. */
  values: readonly (readonly (number | null)[])[];
  series: readonly ChartSeries[];
  colors: readonly string[];
  scale: Scale;
  /** Which of the series are lines. Left out, all. */
  isLine?: (at: number) => boolean;
};

const isAll = (): boolean => true;

/** The lines of the series, over the whole plot. `isOverBars` parts them from what is behind them. */
export function Lines({
  values,
  series,
  colors,
  scale,
  isLine = isAll,
  hasArea = false,
  isOverBars = false,
}: LinesProps & { hasArea?: boolean; isOverBars?: boolean }) {
  // Each place is the middle of its column, so that the points are above their names
  const pointsOf = (at: number): (Point | null)[] =>
    values.map((row, index) => {
      const value = row[at] ?? null;
      return value === null
        ? null
        : { x: ((index + 0.5) / values.length) * 100, y: 100 - placeOf(scale, value) };
    });
  const zero = 100 - placeOf(scale, 0);
  return (
    <svg className={s['lines']} viewBox="0 0 100 100" preserveAspectRatio="none">
      {series.map(({ key, dashed = false }, at) => {
        if (!isLine(at)) return null;
        const points = pointsOf(at);
        const line = linesOf(points);
        return (
          <g key={key} style={markOf(colors[at] ?? '', at)}>
            {hasArea ? <path className={s['area']} d={areasOf(points, zero)} /> : null}
            {isOverBars ? <path className={cx(s['line'], s['is-edge'])} d={line} /> : null}
            <path className={cx(s['line'], dashed && s['is-dashed'])} d={line} />
          </g>
        );
      })}
    </svg>
  );
}

/** The points of the lines at one place. They show on hover, and where a line has no other. */
export function Dots({
  values,
  series,
  colors,
  scale,
  isLine = isAll,
  row,
}: LinesProps & { row: number }) {
  const isGap = (place: number, at: number): boolean => (values[place]?.[at] ?? null) === null;
  return (
    <>
      {series.map(({ key }, at) => {
        const value = values[row]?.[at] ?? null;
        return value === null || !isLine(at) ? null : (
          <span
            key={key}
            className={cx(s['dot'], isGap(row - 1, at) && isGap(row + 1, at) && s['is-alone'])}
            style={styleOf({
              bottom: `${placeOf(scale, value)}%`,
              ...markOf(colors[at] ?? '', at),
            })}
          />
        );
      })}
    </>
  );
}
