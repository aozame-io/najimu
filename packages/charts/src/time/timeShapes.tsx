/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import type { ReactElement } from '#jsx';

import { cx, styleOf } from '../shared/cx';
import type { Part } from '../shared/data';
import { runsOf, type Point } from '../shared/path';
import { placeOf, type Scale } from '../shared/scale';
import { keptRows, type TimeRow } from './timeRows';
import type { TimeSeries } from './timeSeriesProps';

import chart from '../shared/chart.module.css';
import s from './timeSeriesChart.module.css';

type TimeShapesProps = {
  /** Those of the period, and one more at each side. */
  rows: readonly TimeRow[];
  /** For each row, where each series starts and ends on the value axis. */
  parts: readonly (readonly (Part | null)[])[];
  series: readonly TimeSeries[];
  colors: readonly string[];
  isShown: (at: number) => boolean;
  isStacked: boolean;
  hasArea: boolean;
  /** For bars, the time that each has for itself. */
  barTime: number | undefined;
  across: Scale;
  up: Scale;
};

/** How much of its place a bar takes. */
const BAR = 0.8;

const short = (value: number): number => Number(value.toFixed(2));

const textOf = (points: readonly Point[]): string =>
  points.map(({ x, y }) => `${short(x)} ${short(y)}`).join('L');

/** The line. A row between two gaps has none: a stroke of no length with round ends is a dot. */
const strokesOf = (points: readonly (Point | null)[]): string =>
  runsOf(points)
    .map((run) => `M${textOf(run)}${run.length === 1 ? 'h0' : ''}`)
    .join('');

/** The shape between two lines, for each run without a gap. */
function betweenOf(tops: readonly (Point | null)[], floors: readonly (Point | null)[]): string {
  const below = runsOf(floors);
  return runsOf(tops)
    .map((run, at) =>
      run.length < 2 ? '' : `M${textOf(run)}L${textOf((below[at] ?? []).toReversed())}Z`,
    )
    .join('');
}

/** The lines, the fills or the bars of all series. */
export function TimeShapes(props: TimeShapesProps) {
  const { rows, parts, series, colors, isShown, isStacked, hasArea, barTime, across, up } = props;
  const length = across.max - across.min;
  // Not `placeOf`, which keeps what is outside at the edge: the lines go on there, and are cut off
  const left = (time: number): number => ((time - across.min) / length) * 100;
  const top = (value: number): number => 100 - placeOf(up, value);
  // The parts of a stack are kept at the same rows, so that each still stands on the one before
  const together =
    isStacked && barTime === undefined
      ? keptRows(rows, (row) =>
          (parts[row] ?? []).reduce((sum, part) => Math.max(sum, part?.to ?? 0), 0),
        )
      : undefined;

  const barsOf = (at: number, width: number): string =>
    rows
      .map(({ time }, row) => {
        const part = parts[row]?.[at] ?? null;
        if (part === null || part.from === part.to) return '';
        const [low, high] = [short(top(part.from)), short(top(part.to))];
        return `M${short(left(time) - width / 2)} ${low}h${short(width)}V${high}h${short(-width)}Z`;
      })
      .join('');

  const linesAt = (at: number, { key, dashed = false }: TimeSeries): ReactElement => {
    const kept = together ?? keptRows(rows, (row) => parts[row]?.[at]?.to ?? null);
    const pointsOf = (side: 'from' | 'to'): (Point | null)[] =>
      kept.map((row) => {
        const part = parts[row]?.[at] ?? null;
        const time = rows[row]?.time;
        return part === null || time === undefined ? null : { x: left(time), y: top(part[side]) };
      });
    const points = pointsOf('to');
    return (
      <g key={key} style={styleOf({ '--mark': colors[at] ?? '' })}>
        {hasArea || isStacked ? (
          <path
            className={cx(chart['area'], isStacked && s['is-stacked'])}
            d={betweenOf(points, pointsOf('from'))}
          />
        ) : null}
        <path
          className={cx(chart['line'], s['line'], dashed && chart['is-dashed'])}
          d={strokesOf(points)}
        />
      </g>
    );
  };

  return (
    <svg className={s['lines']} viewBox="0 0 100 100" preserveAspectRatio="none">
      {series.map((one, at) => {
        if (!isShown(at)) return null;
        if (barTime === undefined) return linesAt(at, one);
        return (
          <path
            key={one.key}
            className={s['bars']}
            style={styleOf({ '--mark': colors[at] ?? '' })}
            d={barsOf(at, (barTime / length) * 100 * BAR)}
          />
        );
      })}
    </svg>
  );
}
