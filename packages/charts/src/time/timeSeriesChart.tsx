/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useLocale } from '#core';
import { useState } from '#jsx';

import { cx, heightOf, styleOf } from '../shared/cx';
import { axisOf, axisWriterOf, colorOf, colorsOf, knownMarks, writerOf } from '../shared/data';
import { MarkLines, MarkTexts } from '../shared/marks';
import { Numbers } from '../shared/numbers';
import { logScaleOf, placeOf, type Scale } from '../shared/scale';
import { busyOf, isShown, stateOf } from '../shared/state';
import { useTimeWords } from '../words';
import { TimeCursor } from './timeCursor';
import { TimeLegend } from './timeLegend';
import {
  endOf,
  firstFrom,
  partsOf,
  statOf,
  stepOfRows,
  timeRowsOf,
  type TimeRow,
} from './timeRows';
import { momentWriterOf, periodScaleOf, timeAxisWriterOf } from './times';
import type { TimeSeriesChartProps, TimeStat } from './timeSeriesProps';
import { TimeShapes } from './timeShapes';
import type { Happened } from './timeTip';

// The chart colors, which are no class
import '../shared/colors.module.css';
import chart from '../shared/chart.module.css';
import s from './timeSeriesChart.module.css';

/** Up to so many rows, the table has each of them. With more, nobody reads it, and it says what they are together. */
const ROWS = 120;
const STATS: readonly TimeStat[] = ['last', 'min', 'mean', 'max'];

const NONE: readonly never[] = [];

/**
 * Numbers over time, as they are watched: from one series of a day to dozens with thousands of rows.
 * The plot is a period, with rows at any time in it, where `LineChart` has a place for each row.
 *
 * The pointer or the arrow keys show the numbers of a time. A drag marks a part to look into, and
 * charts of the same `group` show the same time together.
 */
export function TimeSeriesChart({
  label,
  data,
  x,
  series,
  from,
  to,
  shape = 'line',
  stacked = false,
  log = false,
  format,
  min,
  max,
  marks: givenMarks,
  events: givenEvents = NONE,
  group,
  onZoom,
  stats = NONE,
  legend = series.length > 1 || stats.length > 0,
  height = 200,
  table = true,
  xLabel,
  tableLabel,
  className,
  empty,
  ...own
}: TimeSeriesChartProps) {
  const locale = useLocale(own.locale);
  const words = useTimeWords();
  const [hidden, setHidden] = useState<readonly string[]>([]);
  const isDrawn = (at: number): boolean => !hidden.includes(series[at]?.key ?? '');

  const all = timeRowsOf(data, x, series);
  const start = endOf(from, all[0]?.time ?? 0);
  const end = endOf(to, all.at(-1)?.time ?? start);
  const [first, last] = [firstFrom(all, start), firstFrom(all, end + 1)];
  const rows = all.slice(first, last);
  const hasRows = rows.length > 0;
  const state = stateOf(own, !hasRows);
  const about = {
    className: cx(chart['chart'], height === 'fill' && chart['is-filling'], className),
    'aria-label': label,
    'aria-busy': busyOf(own),
    style: styleOf({ '--plot-height': heightOf(height) }),
  };
  if (!hasRows && (state !== null || isShown(empty)))
    return (
      <figure {...about}>
        <div className={chart['none']}>{state ?? empty}</div>
      </figure>
    );

  const isBar = shape === 'bar';
  const isStacked = stacked || isBar;
  const isLog = log && !isStacked;
  // A series that is hidden takes no room, neither in a stack nor on the axis
  const seen = (row: TimeRow): TimeRow => ({
    time: row.time,
    values: row.values.map((value, at) =>
      !isDrawn(at) || (isLog && value !== null && value <= 0) ? null : value,
    ),
  });
  // One row more at each side, so that the lines go on to the edges
  const drawn = all.slice(Math.max(0, first - 1), last + 1).map(seen);
  const inside = rows.map(seen);
  const parts = drawn.map((row) => partsOf(row, isStacked));
  const marks = knownMarks(givenMarks);
  const step = stepOfRows(drawn);
  const wide = Number.isFinite(step) ? step : Math.max(1, end - start);
  const across = isBar
    ? withRoom(periodScaleOf(start, end), wide / 2, { from, to })
    : periodScaleOf(start, end);
  const up = upOf();
  const colors = colorsOf(series);
  const write = writerOf(locale, format);
  const writeUp = axisWriterOf(locale, format, up);
  const writeTime = momentWriterOf(
    locale,
    rows.map(({ time }) => time),
  );
  const writeAcross = timeAxisWriterOf(locale, across);
  const events: Happened[] = givenEvents
    .map(({ at, to: over, label: name, color }) => ({
      from: endOf(at, 0),
      to: over === undefined ? null : endOf(over, 0),
      label: name,
      color: color === undefined ? undefined : colorOf(color, 0),
    }))
    .filter((one) => one.from <= across.max && (one.to ?? one.from) >= across.min);

  const hasTable = rows.length <= ROWS;
  const tableStats = STATS.map((stat) => ({
    key: stat,
    label: {
      last: words.chartLast,
      min: words.chartMin,
      mean: words.chartMean,
      max: words.chartMax,
    }[stat],
  }));
  return (
    <figure {...about}>
      <div className={chart['body']}>
        <div className={s['upward']} aria-hidden="true">
          {up.ticks.map((tick) => (
            <span key={tick} className={s['tick']} style={{ bottom: `${placeOf(up, tick)}%` }}>
              {writeUp(tick)}
            </span>
          ))}
        </div>
        <div className={chart['plot']}>
          <div aria-hidden="true">
            {up.ticks.map((tick) => (
              <span
                key={tick}
                className={cx(chart['rule'], tick === 0 && chart['is-zero'])}
                style={{ bottom: `${placeOf(up, tick)}%` }}
              />
            ))}
            {events.map(({ from: at, to: over, label: name, color }) => (
              <span
                key={`${at} ${name}`}
                className={cx(chart['event'], over !== null && chart['is-span'])}
                style={styleOf({
                  left: `${placeOf(across, at)}%`,
                  ...(over === null ? {} : { right: `${100 - placeOf(across, over)}%` }),
                  ...(color === undefined ? {} : { '--mark': color }),
                })}
              />
            ))}
            <TimeShapes
              rows={drawn}
              isShown={isDrawn}
              barTime={isBar ? wide : undefined}
              hasArea={shape === 'area'}
              {...{ series, colors, parts, isStacked, across, up }}
            />
            <MarkLines scale={up} marks={marks} />
          </div>
          <TimeCursor
            rows={inside}
            isShown={isDrawn}
            {...{ label, series, colors, isStacked, across, up, events, write, writeTime }}
            {...{ group, onZoom }}
          />
        </div>
        <div className={s['across']} aria-hidden="true">
          {across.ticks.map((tick, at) => (
            <span
              key={tick}
              className={cx(
                s['moment'],
                at % 2 === 1 && s['is-extra'],
                placeOf(across, tick) < 4 && s['is-first'],
                placeOf(across, tick) > 96 && s['is-last'],
              )}
              style={{ left: `${placeOf(across, tick)}%` }}
            >
              {writeAcross(tick)}
            </span>
          ))}
        </div>
      </div>
      {legend ? (
        <TimeLegend
          isLine={!isBar}
          isShown={isDrawn}
          onToggle={(key) =>
            setHidden((before) =>
              before.includes(key) ? before.filter((one) => one !== key) : [...before, key],
            )
          }
          {...{ label, series, colors, stats, rows, write }}
        />
      ) : null}
      <MarkTexts marks={marks} write={write} />
      {events.map(({ from: at, to: over, label: name }) => (
        <div key={`${at} ${name}`} className={chart['hidden']}>
          {`${[at, over].flatMap((time) => (time === null ? [] : [writeTime(time)])).join(' – ')}: ${name}`}
        </div>
      ))}
      {hasTable ? (
        <Numbers
          isOpenable={table}
          xLabel={xLabel ?? words.chartTime}
          names={rows.map(({ time }) => writeTime(time))}
          values={rows.map(({ values }) => values)}
          {...{ label, tableLabel, locale, series, write }}
        />
      ) : (
        <Numbers
          isOpenable={table}
          xLabel={undefined}
          names={series.map(({ label: name }) => name)}
          series={tableStats}
          values={series.map((_, at) => STATS.map((stat) => statOf(rows, at, stat)))}
          {...{ label, tableLabel, locale, write }}
        />
      )}
      {state}
    </figure>
  );

  /** The value axis: of what is drawn, up to where it ends. */
  function upOf(): Scale {
    const known = inside.map((row) => partsOf(row, isStacked));
    if (!isLog) return axisOf(known, { min, max, marks });
    const used = [
      ...known.flatMap((row) => row.flatMap((part) => (part === null ? [] : [part.to]))),
      ...marks.map(({ value }) => value),
    ];
    return logScaleOf(
      min ?? used.reduce((least, value) => (value > 0 ? Math.min(least, value) : least), Infinity),
      max ?? used.reduce((most, value) => Math.max(most, value), -Infinity),
    );
  }
}

/** Half a bar more at an end that the app did not choose, so that the first and the last are whole. */
function withRoom(
  { min, max, ticks }: Scale,
  half: number,
  given: { from: string | undefined; to: string | undefined },
): Scale {
  return {
    min: given.from === undefined ? min - half : min,
    max: given.to === undefined ? max + half : max,
    ticks,
  };
}
