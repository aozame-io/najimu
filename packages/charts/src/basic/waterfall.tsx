/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useLocale } from '#core';

import { cx, styleOf } from '../shared/cx';
import {
  colorOf,
  leastOf,
  mostOf,
  singleOf,
  writerOf,
  type ChartColor,
  type ChartFormat,
} from '../shared/data';
import { RowName } from '../time/rowName';
import { placeOf, scaleOf } from '../shared/scale';
import { busyOf, isShown, stateOf, type StateProps } from '../shared/state';

// The chart colors, which are no class
import '../shared/colors.module.css';
import s from './waterfall.module.css';

export type WaterfallChange = {
  /** What changed. */
  label: string;
  /** By how much: above zero for more, below zero for less. */
  value: number;
  /** The address of its page: the name is then a link. */
  href?: string;
};

export type WaterfallProps = StateProps & {
  /** What the chart shows, in a few words: the name of the list for screen readers. */
  label: string;
  /** What it was before: `{ label: 'Last week', value: 120 }`. Left out, the changes start at zero. */
  start?: { label: string; value: number };
  /** The changes, in the order they are shown. Up to about ten; put the small ones together. */
  changes: readonly WaterfallChange[];
  /** The name of the last bar, such as `This week`. Its number is the start and all changes together. */
  end: string;
  /** How numbers are written: options of `Intl.NumberFormat`, or a function. Changes get a plus or a minus. */
  format?: ChartFormat;
  /**
   * The number where the bars start. Left out, zero, unless the changes would then be too small to see. The
   * first and the last bar fade out where they are cut off.
   */
  min?: number;
  /** The color of what got more. Left out, the first of the chart colors. */
  rising?: ChartColor;
  /** The color of what got less. Left out, the second of the chart colors. */
  falling?: ChartColor;
  /** A locale for the numbers, such as `de-DE`. Left out, that of `UiProvider`, then of the page. */
  locale?: string;
  /** For its place on the page, such as the width. */
  className?: string | undefined;
};

/** The changes take at least this part of the width, or the bars do not start at zero. */
const SEEN = 0.25;

/** Without the dust of binary fractions: 0.1 + 0.2 is 0.3 here. */
const plus = (a: number, b: number): number => Number((a + b).toPrecision(12));

/**
 * Where the bars start. Changes of a few percent are a hair at the end of two long bars: then only the
 * part of the numbers in which something happens is drawn.
 */
function floorOf(levels: readonly number[]): number {
  const [least, most] = [leastOf(levels), mostOf(levels)];
  if (least <= 0 || most - least >= most * SEEN || most === least) return Math.min(0, least);
  // Some of the first bar has to be left, or it would look like nothing
  return scaleOf(Math.max(0, least - (most - least) / 2), most).min;
}

/**
 * How one number became another: what each part added or took away, from the size of last week to that of
 * this week. Each bar begins where the one before ended. All of it is text, also without script.
 */
export function Waterfall({
  label,
  start,
  changes,
  end,
  format,
  min,
  rising,
  falling,
  className,
  empty,
  ...own
}: WaterfallProps) {
  const locale = useLocale(own.locale);
  const known = changes.map((change) => ({
    ...change,
    value: Number.isFinite(change.value) ? change.value : 0,
  }));
  const isNone = changes.length === 0;
  const state = stateOf(own, isNone);
  const write = writerOf(locale, format);
  const writeChange =
    typeof format === 'function'
      ? (value: number): string => `${value > 0 ? '+' : ''}${format(value)}`
      : writerOf(locale, { ...format, signDisplay: 'exceptZero' });
  const first = start?.value ?? 0;
  /** What the number is after each change. */
  const levels = known.map((_, at) =>
    known.slice(0, at + 1).reduce((sum, { value }) => plus(sum, value), first),
  );
  const last = levels.at(-1) ?? first;
  const base = min ?? floorOf(start === undefined ? [0, ...levels] : [first, ...levels]);
  const top = mostOf([first, ...levels], Math.max(0, base));
  const scale = { min: base, max: top > base ? top : base + 1, ticks: [] };
  const colors = { up: colorOf(rising, 0), down: colorOf(falling, 1), whole: singleOf(undefined) };
  const isCut = base > 0;

  type Bar = {
    name: string;
    href?: string | undefined;
    text: string;
    from: number;
    to: number;
    color: string;
    isWhole: boolean;
    isLast?: boolean;
  };
  const whole = (name: string, value: number): Bar => ({
    name,
    text: write(value),
    from: Math.max(0, base),
    to: value,
    color: colors.whole,
    isWhole: true,
  });
  const bars: Bar[] = [
    ...(start === undefined ? [] : [whole(start.label, first)]),
    ...known.map(({ label: name, href, value }, at) => ({
      name,
      href,
      text: writeChange(value),
      from: levels[at - 1] ?? first,
      to: levels[at] ?? first,
      color: value < 0 ? colors.down : colors.up,
      isWhole: false,
    })),
    { ...whole(end, last), isLast: true },
  ];
  return (
    <div className={cx(s['waterfall'], className)} aria-busy={busyOf(own)}>
      {isNone && (state !== null || isShown(empty)) ? null : (
        <ol className={s['steps']} aria-label={label}>
          {bars.map(({ name, href, text, from, to, color, isWhole, isLast = false }, at) => {
            const [a, b] = [placeOf(scale, Math.min(from, to)), placeOf(scale, Math.max(from, to))];
            return (
              // oxlint-disable-next-line react/no-array-index-key -- two rows may have the same name
              <li key={at} className={cx(s['step'], isWhole && s['is-whole'])}>
                <RowName name={name} href={href} />{' '}
                <span className={s['strip']} aria-hidden="true">
                  <span
                    className={cx(s['bar'], isWhole && isCut && s['is-cut'])}
                    style={styleOf({
                      left: `${a}%`,
                      width: `${Number((b - a).toFixed(3))}%`,
                      '--mark': color,
                    })}
                  />
                  {isLast ? null : (
                    <span className={s['link']} style={{ left: `${placeOf(scale, to)}%` }} />
                  )}
                </span>
                <span className={s['value']}>{text}</span>
              </li>
            );
          })}
        </ol>
      )}
      {state ?? (isNone ? empty : null)}
    </div>
  );
}
