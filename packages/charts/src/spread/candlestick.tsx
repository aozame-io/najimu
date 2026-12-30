/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useFlowWords } from '../flow/flowWords';
import { cx, styleOf } from '../shared/cx';
import { leastOf, mostOf, singleOf, type ChartColor } from '../shared/data';
import { Frame, type ChartProps } from '../shared/frame';
import { placeOf, scaleOf } from '../shared/scale';

import s from './candlestick.module.css';

export type Candle = {
  /** The name of its place on the axis, such as the day. */
  label: string;
  /** The first number of the time. */
  open: number;
  /** The highest number of the time. */
  high: number;
  /** The lowest number of the time. */
  low: number;
  /** The last number of the time. */
  close: number;
};

export type CandlestickProps = Pick<
  ChartProps,
  | 'label'
  | 'marks'
  | 'height'
  | 'table'
  | 'xLabel'
  | 'tableLabel'
  | 'loading'
  | 'error'
  | 'onRetry'
  | 'empty'
  | 'format'
  | 'locale'
  | 'className'
> & {
  /** One for each span of time, in order. */
  data: readonly Candle[];
  /** The color when the last number is above the first. Left out, that of what is good in the app. Those bodies are hollow, so that the color does not say it alone. */
  rising?: ChartColor;
  /** The color when the last number is below the first. Left out, that of an error in the app. */
  falling?: ChartColor;
};

/**
 * Where a number started, ended and went to in each span of time: prices, or the queue of a service.
 * The body goes from the first number to the last, and is hollow when it rose. The line goes from the
 * lowest to the highest. The value axis does not start at zero.
 */
export function Candlestick({
  data,
  rising = 'var(--najimu-success)',
  falling = 'var(--najimu-danger)',
  marks = NONE,
  ...props
}: CandlestickProps) {
  const words = useFlowWords();
  const ends = [
    ...data.flatMap(({ open, high, low, close }) => [open, high, low, close]),
    ...marks.map(({ value }) => value),
  ].filter((value) => Number.isFinite(value));
  const scale = ends.length === 0 ? scaleOf(0, 1) : scaleOf(leastOf(ends), mostOf(ends));
  return (
    <Frame
      {...props}
      data={data}
      marks={marks}
      x="label"
      series={[
        { key: 'open', label: words.chartOpen, color: MUTED },
        { key: 'high', label: words.chartHigh, color: MUTED },
        { key: 'low', label: words.chartLow, color: MUTED },
        { key: 'close', label: words.chartClose, color: MUTED },
      ]}
      legend={false}
      scale={scale}
      mark="bar"
      renderColumn={(row) => {
        const candle = data[row];
        if (candle === undefined) return null;
        const { open, high, low, close } = candle;
        // A number that is missing leaves a gap: half a candle would say something wrong
        if (![open, high, low, close].every((value) => Number.isFinite(value))) return null;
        const [top, bottom] = [placeOf(scale, high), placeOf(scale, low)];
        const [from, to] = [Math.min(open, close), Math.max(open, close)].map((value) =>
          placeOf(scale, value),
        );
        return (
          <span
            className={s['candle']}
            style={styleOf({ '--mark': singleOf(close >= open ? rising : falling) })}
          >
            <span
              className={s['wick']}
              style={styleOf({ bottom: `${bottom}%`, height: `${top - bottom}%` })}
            />
            <span
              className={cx(s['body'], close >= open && s['is-rising'])}
              style={styleOf({ bottom: `${from}%`, height: `${(to ?? 0) - (from ?? 0)}%` })}
            />
          </span>
        );
      }}
    />
  );
}

const NONE: readonly never[] = [];

const MUTED = 'var(--najimu-text-muted)';
