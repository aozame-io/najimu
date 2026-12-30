/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useLocale } from '#core';

import { cx, styleOf } from '../shared/cx';
import { writerOf, type ChartColor } from '../shared/data';
import { meantColor, type ChartTone } from '../shared/levels';
import { Numbers } from '../shared/numbers';
import { placeOf } from '../shared/scale';
import { busyOf, isShown, stateOf, type StateProps } from '../shared/state';
import { TAPPED } from '../shared/tapped';
import { useQuiet } from '../shared/useQuiet';
import { useNumberWords } from '../words';
import { RowName } from './rowName';
import { shareOfState, spansOf } from './stateSpans';
import { momentWriterOf, periodScaleOf, timeAxisWriterOf, timeIn } from './times';

// The chart colors, which are no class
import '../shared/colors.module.css';
import chart from '../shared/chart.module.css';
import s from './stateTimeline.module.css';

export type TimelineState = {
  /** What is under `state` in the spans that are in it. */
  key: string;
  /** Its name, for the legend, the hover and the table: `Down`. */
  label: string;
  /** Whether it is good or bad. It counts before `color`. */
  tone?: ChartTone;
  /** Left out, the states take the chart colors in order. */
  color?: ChartColor;
};

export type StateSpan = {
  /** When it began: `2026-12-22T09:30` as a clock on the wall shows it, without a time zone. */
  from: string;
  /** When it was over. Left out, it goes on until the next one, or to the end. */
  to?: string;
  /** The key of its state. */
  state: string;
};

export type StateRow = {
  /** What was in these states: `Payments`. */
  label: string;
  /** The address of its page. The name is then a link. */
  href?: string;
  /** From the first to the last. Where there is none, nothing is known. */
  spans: readonly StateSpan[];
};

export type StateTimelineProps = StateProps & {
  /** What the chart shows, in a few words: its name for screen readers, and the caption of its table. */
  label: string;
  /** From top to bottom. */
  rows: readonly StateRow[];
  /** The states there are, with their names and colors. */
  states: readonly TimelineState[];
  /** The time where the chart starts, written as in the spans. */
  from: string;
  /** The time where it ends. */
  to: string;
  /** The key of the state whose share of the time is at the end of each row: `up`, for how long a service was there. */
  share?: string;
  /** `false` takes away the link that opens the spans as a table. Screen readers get the table either way. */
  table?: boolean;
  /** The words of the link to the table. Left out: "Data table", in English, Japanese or Chinese. */
  tableLabel?: string;
  /** A locale for the times, such as `de-DE`. Left out, that of `UiProvider`, then of the page. */
  locale?: string;
  /** For its place on the page, such as the width. */
  className?: string | undefined;
};

const CHART = 'StateTimeline';

/**
 * Which state each of several things was in, and when: services that were up or down, a job that ran or
 * failed. Checks at even times are spans one after the other, and equal ones that follow are drawn as one.
 */
export function StateTimeline({
  label,
  rows: given,
  states,
  from,
  to,
  share,
  table = true,
  tableLabel,
  className,
  empty,
  ...own
}: StateTimelineProps) {
  const locale = useLocale(own.locale);
  const words = useNumberWords();
  const figureRef = useQuiet(chart['is-quiet']);
  const isNone = given.length === 0;
  const state = stateOf(own, isNone);
  const about = {
    className: cx(chart['chart'], className),
    'aria-label': label,
    'aria-busy': busyOf(own),
  };
  if (isNone && (state !== null || isShown(empty)))
    return (
      <figure ref={figureRef} {...about}>
        {state ?? empty}
      </figure>
    );

  const across = periodScaleOf(timeIn(CHART, from) ?? 0, timeIn(CHART, to) ?? 0);
  const rows = given.map((row) => ({ ...row, spans: spansOf(row.spans, across) }));
  const writeTime = momentWriterOf(
    locale,
    rows.flatMap(({ spans }) => spans.flatMap((span) => [span.from, span.to])),
  );
  const writeAcross = timeAxisWriterOf(locale, across);
  const writeShare = writerOf(locale, { style: 'percent', maximumFractionDigits: 2 });
  const places = new Map(states.map((one, at) => [one.key, at]));
  const lookOf = (key: string): { name: string; color: string } => {
    const at = places.get(key);
    const one = at === undefined ? undefined : states[at];
    return one === undefined || at === undefined
      ? { name: key, color: meantColor({ tone: 'neutral' }, 0) }
      : { name: one.label, color: meantColor(one, at) };
  };
  const all = rows.flatMap(({ label: name, spans }) => spans.map((span) => ({ name, span })));
  return (
    <figure ref={figureRef} {...about} {...TAPPED}>
      <ul className={chart['legend']}>
        {states.map(({ key, label: name }) => (
          <li key={key} className={chart['entry']}>
            <span className={chart['key']} style={styleOf({ '--mark': lookOf(key).color })} />
            {name}
          </li>
        ))}
      </ul>
      <div className={cx(s['rows'], share !== undefined && s['has-share'])}>
        {rows.map(({ label: name, href, spans }, row) => (
          // oxlint-disable-next-line react/no-array-index-key -- two rows may have the same name
          <div key={row} className={s['row']}>
            <RowName name={name} href={href} />
            <div className={s['strip']} aria-hidden="true">
              {spans.flatMap((span) => {
                const { name: what, color } = lookOf(span.state);
                const [left, right] = [placeOf(across, span.from), placeOf(across, span.to)];
                const isEnd = left > 50;
                return [
                  <span
                    key={span.from}
                    className={s['span']}
                    style={styleOf({
                      left: `${left}%`,
                      width: `${Number((right - left).toFixed(3))}%`,
                      '--mark': color,
                    })}
                  >
                    <span className={s['state']}>{what}</span>
                  </span>,
                  <span
                    key={`${span.from} tip`}
                    className={cx(chart['tip-line'], s['tip-line'], isEnd && chart['is-end'])}
                    style={styleOf({
                      '--from': `${isEnd ? Number((100 - right).toFixed(3)) : left}%`,
                    })}
                  >
                    <span className={chart['tip']}>
                      <b>{what}</b>
                      <span>{`${writeTime(span.from)} – ${writeTime(span.to)}`}</span>
                    </span>
                  </span>,
                ];
              })}
            </div>
            {share === undefined ? null : (
              <span className={s['share']}>
                <span className={chart['hidden']}>{`${lookOf(share).name} `}</span>
                {writeOf(shareOfState(spans, share))}
              </span>
            )}
          </div>
        ))}
        <div className={s['row']} aria-hidden="true">
          <span />
          <div className={s['times']}>
            {across.ticks.map((tick, at) => (
              <span
                key={tick}
                className={cx(
                  s['time'],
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
      </div>
      <Numbers
        isOpenable={table}
        xLabel={undefined}
        names={all.map(({ name }) => name)}
        series={[
          { key: 'state', label: words.chartState },
          { key: 'from', label: words.chartFrom },
          { key: 'to', label: words.chartTo },
        ]}
        values={all.map(({ span }) => [
          lookOf(span.state).name,
          writeTime(span.from),
          writeTime(span.to),
        ])}
        write={String}
        {...{ label, tableLabel, locale }}
      />
      {state}
    </figure>
  );

  function writeOf(part: number | null): string {
    return part === null ? '–' : writeShare(part);
  }
}
