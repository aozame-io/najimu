/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { cx, styleOf } from '../shared/cx';
import { useTimeWords } from '../words';

import chart from '../shared/chart.module.css';
import s from './timeSeriesChart.module.css';

/** What happened, with its times as numbers. */
export type Happened = {
  from: number;
  to: number | null;
  label: string;
  color: string | undefined;
};

type TimeTipProps = {
  /** Where its time is in the plot, in percent. */
  left: number;
  /** The time in words. */
  time: string;
  happened: readonly Happened[];
  /** Those that are drawn, with their numbers. */
  series: readonly { key: string; label: string; index: number; value: number | null }[];
  colors: readonly string[];
  textOf: (value: number | null) => string;
};

/** So many series are named: the largest. More would be higher than the plot. */
const NAMED = 10;

/** The numbers of one time, on the side of it where there is more room. */
export function TimeTip({ left, time, happened, series, colors, textOf }: TimeTipProps) {
  const words = useTimeWords();
  const named =
    series.length <= NAMED
      ? series
      : series.toSorted((a, b) => (b.value ?? -Infinity) - (a.value ?? -Infinity)).slice(0, NAMED);
  const isEnd = left > 50;
  const side = `calc(${isEnd ? 100 - left : left}% + var(--najimu-space-l))`;
  return (
    <div
      className={cx(chart['tip'], chart['is-shown'])}
      aria-hidden="true"
      style={{
        left: isEnd ? 'auto' : side,
        right: isEnd ? side : 'auto',
        maxWidth: `min(320px, 50cqi, calc(${isEnd ? left : 100 - left}% - var(--najimu-space-l) - var(--edges)))`,
      }}
    >
      <div className={s['time']}>{time}</div>
      {happened.map(({ label, from, color }) => (
        <div key={`${from} ${label}`} className={s['row']}>
          <span
            className={chart['flag']}
            style={color === undefined ? undefined : styleOf({ '--mark': color })}
          />
          {label}
        </div>
      ))}
      {named.map(({ key, label, index, value }) => (
        <div key={key} className={s['row']}>
          <span
            className={cx(chart['key'], chart['is-line'])}
            style={styleOf({ '--mark': colors[index] ?? '' })}
          />
          <span className={s['name']}>{label}</span>
          <b>{textOf(value)}</b>
        </div>
      ))}
      {named.length < series.length ? (
        <div className={s['time']}>{words.chartMore(series.length - named.length)}</div>
      ) : null}
    </div>
  );
}
