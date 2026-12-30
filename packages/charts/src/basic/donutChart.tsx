/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useLocale } from '#core';

import { cx, styleOf } from '../shared/cx';
import { colorOf, partOf, writerOf, type ChartFormat, type ChartItem } from '../shared/data';
import { busyOf, isShown, stateOf, type StateProps } from '../shared/state';

// The chart colors, which are no class
import '../shared/colors.module.css';
import s from './donut.module.css';

export type DonutChartProps = StateProps & {
  /** What the chart shows, in a few words: its name for screen readers. */
  label: string;
  /** The parts, best from the largest to the smallest. Up to about six; put the rest together. */
  items: readonly ChartItem[];
  /** How numbers are written: options of `Intl.NumberFormat`, or a function. */
  format?: ChartFormat;
  /** In the middle of the ring. Left out, the sum of the parts. */
  total?: string;
  /** Small, under the number in the middle: what it counts, such as `Orders`. */
  totalLabel?: string;
  /**
   * `fill`: the ring gets as large as what the chart is in, which has to have a height, as a widget of a
   * dashboard does. Left out, 160 px.
   */
  height?: 'fill';
  /** A press on a part, or on its name beside the ring: show more of it. */
  onOpen?: ((item: ChartItem) => void) | undefined;
  /** A locale for the numbers, such as `de-DE`. Left out, that of `UiProvider`, then of the page. */
  locale?: string;
  /** For its place on the page, such as the width. */
  className?: string | undefined;
};

/** The space between two parts, in percent of the ring. */
const GAP = 0.8;
/** So that a very small part is still seen. */
const LEAST = 0.4;

const short = (value: number): number => Number(value.toFixed(3));

/**
 * The parts of a whole as a ring, with the number and the share of each part beside it. For a few
 * parts whose sum means something. To compare many, take `BarList`: lengths are easier to compare
 * than angles.
 */
export function DonutChart({
  label,
  items,
  format,
  total,
  totalLabel,
  height,
  className,
  onOpen,
  empty,
  ...own
}: DonutChartProps) {
  const locale = useLocale(own.locale);
  const isNone = items.length === 0;
  const state = stateOf(own, isNone);
  const about = {
    className: cx(s['donut'], height === 'fill' && s['is-filling'], className),
    'aria-label': label,
    'aria-busy': busyOf(own),
  };
  if (isNone && (state !== null || isShown(empty)))
    return (
      <figure {...about}>
        <div className={s['none']}>{state ?? empty}</div>
      </figure>
    );

  const write = writerOf(locale, format);
  const writeShare = writerOf(locale, { style: 'percent', maximumFractionDigits: 1 });
  const parts = items.map(({ value }) => partOf(value));
  const sum = parts.reduce((all, part) => all + part, 0);
  const shares = parts.map((part) => (sum === 0 ? 0 : part / sum));
  const isOne = shares.filter((share) => share > 0).length === 1;
  const startOf = (at: number): number =>
    shares.slice(0, at).reduce((all, share) => all + share, 0) * 100;
  return (
    <figure {...about}>
      <div className={s['ring']} aria-hidden="true">
        <svg className={s['drawing']} viewBox="0 0 100 100">
          <circle className={s['track']} cx="50" cy="50" r="42" />
          {shares.map((share, at) =>
            share === 0 ? null : (
              <circle
                // oxlint-disable-next-line react/no-array-index-key -- two parts may have the same name
                key={at}
                className={cx(s['part'], onOpen !== undefined && s['is-open'])}
                onClick={() => {
                  const item = items[at];
                  if (item !== undefined) onOpen?.(item);
                }}
                cx="50"
                cy="50"
                r="42"
                pathLength="100"
                style={styleOf({
                  strokeDasharray: `${short(Math.max(LEAST, share * 100 - (isOne ? 0 : GAP)))} 100`,
                  strokeDashoffset: String(short(-startOf(at))),
                  '--mark': colorOf(items[at]?.color, at),
                })}
              />
            ),
          )}
        </svg>
        <div className={s['middle']}>
          <span className={s['total']}>{total ?? write(sum)}</span>
          {totalLabel === undefined ? null : <span>{totalLabel}</span>}
        </div>
      </div>
      <ul className={s['parts']}>
        {items.map((item, at) => {
          const inside = (
            <>
              <span className={s['key']} style={styleOf({ '--mark': colorOf(item.color, at) })} />
              <span className={s['name']}>{item.label}</span>{' '}
              <span className={s['value']}>{write(item.value)}</span>{' '}
              <span className={s['share']}>{writeShare(shares[at] ?? 0)}</span>
            </>
          );
          return (
            // oxlint-disable-next-line react/no-array-index-key -- two parts may have the same name
            <li key={at} className={onOpen === undefined ? s['entry'] : undefined}>
              {onOpen === undefined ? (
                inside
              ) : (
                <button
                  type="button"
                  className={cx(s['entry'], s['press'])}
                  onClick={() => onOpen(item)}
                >
                  {inside}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {state === null ? null : <div className={s['state']}>{state}</div>}
    </figure>
  );
}
