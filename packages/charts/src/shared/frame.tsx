/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useLocale } from '#core';
import type { ReactElement, ReactNode } from '#jsx';

import { Columns } from '../basic/columns';
import { cx, heightOf, markOf, styleOf, type ChartHeight } from './cx';
import {
  axisWriterOf,
  colorsOf,
  crowdedOf,
  knownMarks,
  namedEvery,
  nameOf,
  notesOf,
  sideOf,
  valuesOf,
  writerOf,
  type ChartFormat,
  type ChartMark,
  type ChartRow,
  type ChartSeries,
} from './data';
import { EventLines, EventTexts } from './eventLines';
import { eventsOf, type ChartEvent } from './events';
import { MarkLines, MarkTexts } from './marks';
import { Numbers } from './numbers';
import { colorNameOf, legendOf, rowColorsOf } from './rowColors';
import { placeOf, type Scale } from './scale';
import { busyOf, isShown, stateOf } from './state';
import { TAPPED } from './tapped';
import { useQuiet } from './useQuiet';

// The chart colors, which are no class
import './colors.module.css';
import s from './chart.module.css';

/** What both the bar chart and the line chart take. */
export type ChartProps = {
  /** What the chart shows, in a few words: its name for screen readers, and the caption of its table. */
  label: string;
  /** One row for each place along the horizontal axis, in order. */
  data: readonly ChartRow[];
  /** The key of the name of a row: `day` for `{ day: 'Mon', orders: 12 }`. */
  x: string;
  /** What is drawn: for each series the key of its numbers, and its name. */
  series: readonly ChartSeries[];
  /** How numbers are written: options of `Intl.NumberFormat` such as `{ style: 'percent' }`, or a function. */
  format?: ChartFormat;
  /** Where the value axis starts. Left out, at zero, or below it when there are negative numbers. */
  min?: number;
  /** Where the value axis ends. Left out, at a round number above the largest value. */
  max?: number;
  /** Lines across the plot at a number that matters, such as a goal. The value axis reaches them, unless `min` or `max` leave them out. */
  marks?: readonly ChartMark[];
  /** What happened at a row, such as a release: a line at its place, with its name above the plot, on hover and in the table. */
  events?: readonly ChartEvent[];
  /**
   * The height of the plot in pixels, without the legend and the names. Left out, 200.
   * `fill` takes the height of what the chart is in, which has to have one, as a widget of a dashboard does.
   */
  height?: ChartHeight;
  /** The names of the series above the plot. Left out, they are there when there are two or more, or `rowColors`. */
  legend?: boolean;
  /** `false` takes away the link that opens the numbers as a table. Screen readers get the table either way. */
  table?: boolean;
  /** The heading of the first column of the table: what `x` is, such as `Day`. */
  xLabel?: string;
  /** The words of the link to the table. Left out: "Data table", in English, Japanese or Chinese. */
  tableLabel?: string;
  /**
   * The numbers are on their way: `true`, or the words to say it with. With no rows yet, the words
   * are where the plot will be, as high as it. With some, they stay, and the words are below.
   */
  loading?: boolean | string | undefined;
  /** The numbers could not be fetched: the sentence for the user. It counts before `loading`. */
  error?: ReactNode;
  /** Shows `Try again` beside the `error`, and is called when it is pressed. */
  onRetry?: (() => void) | undefined;
  /** A press on a place along the axis: show more of its row, such as the orders of that month. */
  onOpen?: ((row: ChartRow) => void) | undefined;
  /** What shows in place of the plot when there is no row, and nothing is loading or failed. */
  empty?: ReactNode;
  /** A locale for the numbers, such as `de-DE`. Left out, that of `UiProvider`, then of the page. */
  locale?: string;
  /** For its place on the page, such as the width. */
  className?: string | undefined;
};

export type FrameProps = Omit<ChartProps, 'min' | 'max'> & {
  scale: Scale;
  /** The mark in the legend and in the hover. */
  mark: 'bar' | 'line';
  /** What is drawn once for the whole plot, under the columns. */
  under?: ReactElement | undefined;
  /** How the numbers of the axis and of the marks are written, where they are no numbers of `data`. */
  axisFormat?: ChartFormat | undefined;
  /** How the numbers of a series are written, where not as `format` says. */
  formatOf?: ((at: number) => ChartFormat | undefined) | undefined;
  /** A few words after a number, before its `note`. */
  noteOf?: ((row: number, at: number) => string) | undefined;
  /** How many names fit below the plot. Left out, as many as short ones do. */
  mostNames?: number;
  /** The same, over them: lines at places between. */
  over?: ReactElement | undefined;
  /** What `over` says, for screen readers. */
  said?: readonly string[];
  /** What is drawn at each place: the bars of a row, or the points of the lines. */
  renderColumn: (row: number) => ReactElement | null;
};

const NONE: readonly never[] = [];

/** Up to this many names fit under a plot, and half of them under a narrow one. */
const NAMES = 12;
/** A name with more letters than this, such as `10:30 AM`, needs a wider plot. */
const SHORT = 5;

/**
 * Everything around the marks: the legend, the value axis, the names, the numbers on hover and the
 * table. The hover is CSS only, so a chart drawn on a server needs no script, also under a finger.
 */
export function Frame({
  label,
  data,
  x,
  series,
  format,
  marks: given,
  events: happened = NONE,
  height = 200,
  mark,
  legend = series.length > 1 || (mark === 'bar' && series.some(({ rowColors }) => rowColors)),
  table = true,
  xLabel,
  tableLabel,
  className,
  scale,
  under,
  over,
  mostNames,
  said = NONE,
  renderColumn,
  axisFormat,
  formatOf,
  noteOf,
  onOpen,
  empty,
  ...own
}: FrameProps) {
  const locale = useLocale(own.locale);
  const figureRef = useQuiet(s['is-quiet']);
  const hasRows = data.length > 0;
  const state = stateOf(own, !hasRows);
  const colors = colorsOf(series);
  const about = {
    className: cx(s['chart'], height === 'fill' && s['is-filling'], className),
    'aria-label': label,
    'aria-busy': busyOf(own),
    style: styleOf({
      '--plot-height': heightOf(height),
      '--mark': colors[0] ?? '',
    }),
  };
  if (!hasRows && (state !== null || isShown(empty)))
    return (
      <figure ref={figureRef} {...about}>
        <div className={s['none']}>{state ?? empty}</div>
      </figure>
    );

  const writers = series.map((_, at) => writerOf(locale, formatOf?.(at) ?? format));
  const write = (value: number, at: number): string => writers[at]?.(value) ?? '';
  const isLine = (at: number): boolean => mark === 'line' || series[at]?.shape === 'line';
  const writeAxis = axisWriterOf(locale, axisFormat ?? format, scale);
  const names = data.map((row) => nameOf(row, x));
  const values = valuesOf(data, series);
  const rowColors = mark === 'bar' ? rowColorsOf(data, series) : [];
  const notes = notesOf(data, series).map((row, index) =>
    row.map((note, at) => {
      const one = series[at];
      const meant = one === undefined ? '' : colorNameOf(one, rowColors[index]?.[at]);
      return [noteOf?.(index, at) ?? '', note, meant].filter((text) => text !== '').join(', ');
    }),
  );
  const marks = knownMarks(given);
  const events = eventsOf(data, x, happened);
  const hasEvents = events.some((each) => each.length > 0);
  const [every, everyNarrow] = [
    namedEvery(names.length, mostNames ?? NAMES),
    namedEvery(names.length, (mostNames ?? NAMES) / 2),
  ];
  const isWide = names.some((name) => name.length > SHORT);
  const crowded = isWide ? crowdedOf(names.length, every, everyNarrow) : null;
  const key = (at: number, mine?: string): ReactElement => (
    <span
      className={cx(
        s['key'],
        isLine(at) && s['is-line'],
        isLine(at) && series[at]?.dashed === true && s['is-dashed'],
      )}
      style={mine === undefined ? markOf(colors[at] ?? '', at) : styleOf({ '--mark': mine })}
    />
  );
  return (
    <figure ref={figureRef} {...about} {...TAPPED}>
      {legend ? (
        <ul className={s['legend']}>
          {legendOf(data, series, mark === 'bar').map((entry) => (
            <li key={`${entry.at} ${entry.label}`} className={s['entry']}>
              {key(entry.at, entry.isOwn === true ? entry.color : undefined)}
              {entry.label}
            </li>
          ))}
        </ul>
      ) : null}
      <div
        className={cx(s['body'], hasEvents && s['has-events'])}
        aria-hidden={onOpen === undefined ? 'true' : undefined}
      >
        <div className={s['axis']} aria-hidden="true">
          {scale.ticks.map((tick) => (
            <span key={tick} className={s['tick']}>
              {writeAxis(tick)}
            </span>
          ))}
        </div>
        <div className={s['plot']}>
          {scale.ticks.map((tick) => (
            <span
              key={tick}
              className={cx(s['rule'], tick === 0 && s['is-zero'])}
              style={{ bottom: `${placeOf(scale, tick)}%` }}
            />
          ))}
          {hasEvents ? <EventLines events={events} /> : null}
          {under}
          <Columns
            {...{ label, data, names, series, notes, events, renderColumn, onOpen }}
            texts={values.map((row) =>
              row.map((value, at) => (value === null ? '–' : write(value, at))),
            )}
            hasLine={mark === 'line'}
            renderKey={(row, at) => key(at, rowColors[row]?.[at])}
          />
          {over}
          <div aria-hidden="true">
            <MarkLines {...{ scale, marks }} />
          </div>
        </div>
        <div
          aria-hidden="true"
          className={cx(
            s['names'],
            mostNames !== undefined && s['are-long'],
            isWide && s['are-wide'],
          )}
        >
          {names.map((name, row) => {
            const side = row % every === 0 ? sideOf(row, names.length, everyNarrow * 2) : null;
            return (
              <span
                // oxlint-disable-next-line react/no-array-index-key -- two rows may have the same name
                key={row}
                className={cx(
                  side !== null && s['is-near-end'],
                  (row % everyNarrow !== 0 || row === crowded) && s['is-extra'],
                  row % (everyNarrow * 2) !== 0 && s['is-rare'],
                )}
                style={
                  side === null || side === 0 ? undefined : styleOf({ '--side': String(side) })
                }
              >
                {row % every === 0 ? name : ''}
              </span>
            );
          })}
        </div>
      </div>
      <MarkTexts marks={marks} write={writerOf(locale, axisFormat ?? format)} />
      {hasEvents ? <EventTexts {...{ events, names }} /> : null}
      {said.map((text) => (
        <div key={text} className={s['hidden']}>
          {text}
        </div>
      ))}
      <Numbers
        isOpenable={table}
        {...{ label, xLabel, tableLabel, locale, names, events, series, values, notes, write }}
      />
      {state}
    </figure>
  );
}
