/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useEffect, useState, type ReactElement } from '#jsx';

import { cx, styleOf } from '../shared/cx';
import { statOf, type TimeRow } from './timeRows';
import type { TimeSeries, TimeStat } from './timeSeriesProps';
import { useTimeWords } from '../words';

import chart from '../shared/chart.module.css';
import s from './timeSeriesChart.module.css';

type TimeLegendProps = {
  label: string;
  series: readonly TimeSeries[];
  colors: readonly string[];
  isLine: boolean;
  isShown: (at: number) => boolean;
  onToggle: (key: string) => void;
  stats: readonly TimeStat[];
  rows: readonly TimeRow[];
  write: (value: number) => string;
};

/** The names of the series. A press on one hides and shows it. With `stats`, a table with their numbers. */
export function TimeLegend(props: TimeLegendProps) {
  const { label, series, colors, isLine, isShown, onToggle, stats, rows, write } = props;
  const words = useTimeWords();
  // Without script a button does nothing, so until then it is only a name
  const [isLive, setIsLive] = useState(false);
  useEffect(() => setIsLive(true), []);
  const heads: Record<TimeStat, string> = {
    last: words.chartLast,
    min: words.chartMin,
    mean: words.chartMean,
    max: words.chartMax,
  };
  const nameOf = ({ key, label: name, dashed = false }: TimeSeries, at: number): ReactElement => {
    const inside = (
      <>
        <span
          className={cx(
            chart['key'],
            isLine && chart['is-line'],
            isLine && dashed && chart['is-dashed'],
          )}
          style={styleOf({ '--mark': colors[at] ?? '' })}
        />
        {name}
      </>
    );
    return isLive ? (
      <button
        type="button"
        className={s['toggle']}
        aria-pressed={isShown(at) ? 'true' : 'false'}
        onClick={() => onToggle(key)}
      >
        {inside}
      </button>
    ) : (
      <span className={s['toggle']}>{inside}</span>
    );
  };
  if (stats.length === 0)
    return (
      <ul className={cx(chart['legend'], s['legend'])}>
        {series.map((one, at) => (
          <li key={one.key}>{nameOf(one, at)}</li>
        ))}
      </ul>
    );
  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a wide table can be moved with the keyboard too
    <div className={s['stats']} role="region" aria-label={label} tabIndex={0}>
      <table className={chart['table']}>
        <thead>
          <tr>
            {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label -- the corner above the names */}
            <td />
            {stats.map((stat) => (
              <th key={stat} scope="col">
                {heads[stat]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {series.map((one, at) => (
            <tr key={one.key}>
              <th scope="row">{nameOf(one, at)}</th>
              {stats.map((stat) => {
                const value = statOf(rows, at, stat);
                return <td key={stat}>{value === null ? '–' : write(value)}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
