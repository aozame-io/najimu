/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useLocale } from '#core';

import { binsOf, percentileInBins, percentileOf, placeInBins, type HistogramBin } from './bins';
import type { ChartHeight } from '../shared/cx';
import { axisOf, rangeWriterOf, writerOf, type ChartColor, type ChartFormat } from '../shared/data';
import { Frame } from '../shared/frame';
import { placeOf } from '../shared/scale';
import type { StateProps } from '../shared/state';
import { useNumberWords } from '../words';

import chart from '../shared/chart.module.css';
import s from './histogram.module.css';

type HistogramOwn = StateProps & {
  /** What the chart shows, in a few words: its name for screen readers, and the caption of its table. */
  label: string;
  /** Lines at the number that this share of all is not above: `[0.5, 0.95]` for the median and the 95th percentile. */
  percentiles?: readonly number[];
  /** How the numbers that were measured are written: options of `Intl.NumberFormat`, or a function. */
  format?: ChartFormat;
  /** What is counted, for the numbers on hover and the table: `Requests`. Left out: "Count", in the language of the app. */
  countLabel?: string;
  /** What is measured, as the heading of the first column of the table: `Response time`. */
  xLabel?: string;
  /** One of the eight chart colors by its number, or any CSS color. Left out, the main color of the app. */
  color?: ChartColor;
  /**
   * The height of the plot in pixels, without the names below it. Left out, 200.
   * `fill` takes the height of what the chart is in, which has to have one, as a widget of a dashboard does.
   */
  height?: ChartHeight;
  /** `false` takes away the link that opens the numbers as a table. Screen readers get the table either way. */
  table?: boolean;
  /** The words of the link to the table. Left out: "Data table", in English, Japanese or Chinese. */
  tableLabel?: string;
  /** A locale for the numbers, such as `de-DE`. Left out, that of `UiProvider`, then of the page. */
  locale?: string;
  /** For its place on the page, such as the width. */
  className?: string | undefined;
};

export type HistogramProps = HistogramOwn &
  (
    | {
        /** All the numbers. The chart counts them. */
        values: readonly number[];
        /** About how many bars there are. Their ends are at round numbers. Left out, 20. */
        count?: number;
        bins?: never;
      }
    | {
        /** The numbers when they are counted already, from small to large, as a server of metrics does. Each has a bar as wide as the others. */
        bins: readonly HistogramBin[];
        values?: never;
        count?: never;
      }
  );

/**
 * How often numbers of each size come: response times, sizes of orders. An average hides that most
 * are fast and a few very slow, and here it is seen.
 */
export function Histogram({
  values,
  count = 20,
  bins: given,
  percentiles = NONE,
  format,
  countLabel,
  color,
  ...props
}: HistogramProps) {
  const locale = useLocale(props.locale);
  const words = useNumberWords();
  const write = writerOf(locale, format);
  const writeRange = rangeWriterOf(locale, format);
  const bins = given ?? binsOf(values, count);
  const lines = percentiles.flatMap((share) => {
    const value =
      given === undefined ? percentileOf(values, share) : percentileInBins(given, share);
    // `p95`, as everybody who watches a service writes it
    return value === null ? [] : [{ name: `p${Number((share * 100).toFixed(3))}`, value }];
  });
  const scale = axisOf([bins.map(({ count: many }) => ({ from: 0, to: many }))]);
  return (
    <Frame
      {...props}
      data={bins.map(({ from, to, count: many }) => ({
        range: writeRange(from, to),
        many,
      }))}
      x="range"
      series={[
        {
          key: 'many',
          label: countLabel ?? words.chartCount,
          ...(color === undefined ? {} : { color }),
        },
      ]}
      scale={scale}
      mark="bar"
      // A range is longer than a name
      mostNames={6}
      said={lines.map(({ name, value }) => `${name}: ${write(value)}`)}
      renderColumn={(row) => {
        const many = bins[row]?.count ?? 0;
        return many <= 0 ? null : (
          <span className={s['bar']} style={{ height: `${placeOf(scale, many)}%` }} />
        );
      }}
      over={
        <>
          {lines.map(({ name, value }, at) => (
            <span key={name} className={s['line']} style={{ left: `${placeInBins(bins, value)}%` }}>
              <span
                className={chart['mark-name']}
                // Neighbors are often close to each other: every second is a line lower
                style={{
                  insetBlock: `${at % 2 === 0 ? '0' : '1.5lh'} auto`,
                  // And on the side where there is more room
                  insetInline: placeInBins(bins, value) > 60 ? 'auto 2px' : '2px auto',
                }}
              >
                {`${name} ${write(value)}`}
              </span>
            </span>
          ))}
        </>
      }
    />
  );
}

const NONE: readonly never[] = [];
