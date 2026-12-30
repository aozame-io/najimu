/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useLocale } from '#core';

import { cx, styleOf } from '../shared/cx';
import {
  axisWriterOf,
  leastOf,
  mostOf,
  singleOf,
  writerOf,
  type ChartColor,
  type ChartFormat,
} from '../shared/data';
import { Numbers } from '../shared/numbers';
import { logScaleOf, placeOf, scaleOf, type Scale } from '../shared/scale';
import { busyOf, isShown, stateOf, type StateProps } from '../shared/state';
import { TAPPED } from '../shared/tapped';
import { useQuiet } from '../shared/useQuiet';
import { RowName } from '../time/rowName';
import { spreadOf, type Spread } from './spread';
import { useSpreadWords } from './spreadWords';

// The chart colors, which are no class
import '../shared/colors.module.css';
import chart from '../shared/chart.module.css';
import s from './boxPlot.module.css';

export type BoxPlotRow = {
  /** What the numbers are of. */
  label: string;
  /** All of its numbers, in any order. The chart works out the rest. */
  values: readonly number[];
  /** The address of its page: the name is then a link. */
  href?: string;
};

export type BoxPlotProps = StateProps & {
  /** What the chart shows, in a few words: its name for screen readers, and the caption of its table. */
  label: string;
  /** One for each kind that is compared, in the order they are shown. */
  rows: readonly BoxPlotRow[];
  /** How numbers are written: options of `Intl.NumberFormat`, or a function. */
  format?: ChartFormat;
  /** Where the value axis starts. Left out, at zero, or below it when there are negative numbers. */
  min?: number;
  /** Where the value axis ends. Left out, at a round number above the largest value. */
  max?: number;
  /** A logarithmic value axis, for numbers from very small to very large, such as waiting times. Those not above zero are at its start. */
  log?: boolean;
  /** One of the eight chart colors by its number, or any CSS color. Left out, the main color of the app. */
  color?: ChartColor;
  /** `false` takes away the link that opens the numbers as a table. Screen readers get the table either way. */
  table?: boolean;
  /** The heading of the first column of the table: what the rows are, such as `Kind`. */
  xLabel?: string;
  /** The words of the link to the table. Left out: "Data table", in English, Japanese or Chinese. */
  tableLabel?: string;
  /** A locale for the numbers, such as `de-DE`. Left out, that of `UiProvider`, then of the page. */
  locale?: string;
  /** For its place on the page, such as the width. */
  className?: string | undefined;
};

/** With fewer numbers than this, a box would say more than is known: each is drawn as a point instead. */
const FEW = 5;

const percent = (value: number): string => `${Number(value.toFixed(2))}%`;

/** Numbers that are drawn at the same place are one point: thousands of them would make the page heavy. */
const pointsOf = (scale: Scale, values: readonly number[]): number[] => [
  ...new Set(values.map((value) => Number(placeOf(scale, value).toFixed(1)))),
];

/**
 * How the numbers of each kind are spread, below each other: the time until a request is merged, by the
 * kind of the request. The box holds the middle half of the numbers, with a line at the median. The lines
 * beside it reach the numbers that are at most 1.5 boxes away, and each one farther away is a point.
 *
 * The median is written at the end of each row. The other numbers show on hover, and are in the table.
 */
export function BoxPlot({
  label,
  rows,
  format,
  min,
  max,
  log = false,
  color,
  table = true,
  xLabel,
  tableLabel,
  className,
  empty,
  ...own
}: BoxPlotProps) {
  const locale = useLocale(own.locale);
  const words = useSpreadWords();
  const figureRef = useQuiet(chart['is-quiet']);
  const isNone = rows.length === 0;
  const state = stateOf(own, isNone);
  const about = {
    className: cx(chart['chart'], className),
    'aria-label': label,
    'aria-busy': busyOf(own),
    style: styleOf({ '--mark': singleOf(color) }),
  };
  if (isNone && (state !== null || isShown(empty)))
    return (
      <figure ref={figureRef} {...about}>
        {state ?? empty}
      </figure>
    );

  const spreads = rows.map(({ values }) => spreadOf(values));
  const known = spreads.filter((spread) => spread !== null);
  const highest = max ?? mostOf(known.map(({ most }) => most));
  const scale = log
    ? logScaleOf(
        min ??
          leastOf(rows.flatMap(({ values }) => values.filter((one) => one > 0 && one < Infinity))),
        highest,
      )
    : scaleOf(
        min ??
          leastOf(
            known.map(({ least }) => least),
            0,
          ),
        highest,
      );
  const write = writerOf(locale, format);
  const writeAxis = axisWriterOf(locale, format, scale);
  const writeCount = writerOf(locale, undefined);
  const columns = [
    { key: 'count', label: words.chartCount },
    { key: 'least', label: words.chartMin },
    { key: 'low', label: words.chartLowQuarter },
    { key: 'middle', label: words.chartMedian },
    { key: 'high', label: words.chartHighQuarter },
    { key: 'most', label: words.chartMax },
    { key: 'far', label: words.chartFar },
  ];
  const cellsOf = (spread: Spread | null): (string | null)[] =>
    spread === null
      ? columns.map(() => null)
      : [
          writeCount(spread.count),
          ...[spread.least, spread.low, spread.middle, spread.high, spread.most].map(write),
          writeCount(spread.far.length),
        ];

  const boxOf = (spread: Spread, values: readonly number[]) => {
    const isFew = spread.count < FEW;
    const at = (value: number): number => placeOf(scale, value);
    const [from, low, middle] = [at(spread.from), at(spread.low), at(spread.middle)];
    const [high, to] = [at(spread.high), at(spread.to)];
    const points = isFew ? values.filter((value) => Number.isFinite(value)) : spread.far;
    return (
      <>
        {isFew ? null : (
          <>
            <span
              className={s['line']}
              style={{ left: percent(from), width: percent(to - from) }}
            />
            <span className={s['box']} style={{ left: percent(low), width: percent(high - low) }} />
          </>
        )}
        {pointsOf(scale, points).map((place) => (
          <span key={place} className={s['point']} style={{ left: percent(place) }} />
        ))}
        <span className={s['middle']} style={{ left: percent(middle) }} />
      </>
    );
  };

  const tipOf = (spread: Spread) => (
    <span
      className={cx(
        chart['tip-line'],
        s['tip-line'],
        placeOf(scale, spread.middle) > 50 && cx(chart['is-end'], s['is-end']),
      )}
      aria-hidden="true"
    >
      <span className={chart['tip']}>
        {cellsOf(spread).map((text, column) => (
          <span key={columns[column]?.key} className={s['tip-row']}>
            <span>{columns[column]?.label}</span>
            <b>{text}</b>
          </span>
        ))}
      </span>
    </span>
  );

  return (
    <figure ref={figureRef} {...about} {...TAPPED}>
      <div className={s['rows']}>
        {rows.map(({ label: name, href, values }, row) => {
          const spread = spreads[row] ?? null;
          return (
            // oxlint-disable-next-line react/no-array-index-key -- two rows may have the same name
            <div key={row} className={s['row']}>
              <RowName name={name} href={href} />
              <div className={s['strip']} aria-hidden="true">
                {scale.ticks.map((tick) => (
                  <span
                    key={tick}
                    className={s['rule']}
                    style={{ left: percent(placeOf(scale, tick)) }}
                  />
                ))}
                {spread === null ? null : boxOf(spread, values)}
              </div>
              {spread === null ? null : tipOf(spread)}
              <span className={s['value']}>
                <span className={chart['hidden']}>{`${words.chartMedian} `}</span>
                {spread === null ? '–' : write(spread.middle)}
              </span>
            </div>
          );
        })}
        <div className={s['row']} aria-hidden="true">
          <span />
          <div className={s['axis']}>
            {scale.ticks.map((tick) => (
              <span
                key={tick}
                className={s['tick']}
                style={{ left: percent(placeOf(scale, tick)) }}
              >
                {writeAxis(tick)}
              </span>
            ))}
          </div>
          <span className={s['what']}>{words.chartMedian}</span>
        </div>
      </div>
      <Numbers
        isOpenable={table}
        names={rows.map(({ label: name }) => name)}
        series={columns}
        values={spreads.map(cellsOf)}
        write={String}
        {...{ label, xLabel, tableLabel, locale }}
      />
      {state}
    </figure>
  );
}
