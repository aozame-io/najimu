/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useLocale } from '#core';
import type { ReactElement, ReactNode } from '#jsx';

import { cx, styleOf } from '../shared/cx';
import { singleOf, partOf, writerOf, type ChartColor, type ChartFormat } from '../shared/data';
import { busyOf, isShown, stateOf, type StateProps } from '../shared/state';

// The chart colors, which are no class
import '../shared/colors.module.css';
import s from './barList.module.css';

export type BarListItem = {
  /** Its name. A `Link` makes the way to its page. */
  label: string | ReactElement;
  /** `null` where there is no number: a dash stands in its place, and there is no bar. */
  value: number | null;
  /**
   * A few words after the name, quieter than it, such as `of 40 calls`. A `Badge` or a `Link` can
   * stand there too.
   */
  note?: ReactNode;
  /** A color of its own, such as for the one that is meant. */
  color?: ChartColor;
};

export type BarListProps = StateProps & {
  /** What is compared, in a few words: the name of the list for screen readers. */
  label: string;
  /** In the order they are shown: sort them yourself, best with the largest first. */
  items: readonly BarListItem[];
  /** How numbers are written: options of `Intl.NumberFormat`, or a function. */
  format?: ChartFormat;
  /** The number that fills the whole line, such as 1 for shares. Left out, the largest. */
  max?: number;
  /** The color of all bars. Left out, the main color of the app. */
  color?: ChartColor;
  /**
   * `fill`: as high as what the list is in, with as many rows as fit into it, from the top. It has to have
   * a height, as a widget of a dashboard does. Screen readers get all rows. Left out, all of them show.
   */
  height?: 'fill';
  /** A locale for the numbers, such as `de-DE`. Left out, that of `UiProvider`, then of the page. */
  locale?: string;
  /** For its place on the page, such as the width. */
  className?: string | undefined;
};

/**
 * A ranking: names with their numbers, and a bar below each to compare them. For pages by visits or
 * products by sales, also with long names and many rows. Every number is written, so nothing has to
 * be pointed at.
 */
export function BarList({
  label,
  items,
  format,
  max,
  color,
  height,
  className,
  empty,
  ...own
}: BarListProps) {
  const locale = useLocale(own.locale);
  const isNone = items.length === 0;
  const state = stateOf(own, isNone);
  const write = writerOf(locale, format);
  const most = max ?? Math.max(0, ...items.map(({ value }) => partOf(value ?? 0)));
  const widthOf = (value: number): number =>
    most <= 0 ? 0 : Math.min(100, (partOf(value) / most) * 100);
  return (
    <div
      className={cx(s['list'], height === 'fill' && s['is-filling'], className)}
      aria-busy={busyOf(own)}
    >
      {isNone && (state !== null || isShown(empty)) ? null : (
        <ul className={s['bars']} aria-label={label}>
          {items.map(({ label: name, value, note, color: mine }, at) => (
            // oxlint-disable-next-line react/no-array-index-key -- two rows may have the same name
            <li key={at} className={s['row']}>
              <span className={s['name']}>
                {name}
                {isShown(note) ? <span className={s['note']}> {note}</span> : null}
              </span>{' '}
              <span className={s['value']}>{value === null ? '–' : write(value)}</span>
              <span className={s['track']} aria-hidden="true">
                <span
                  className={s['bar']}
                  style={styleOf({
                    width: `${Number(widthOf(value ?? 0).toFixed(3))}%`,
                    '--mark': singleOf(mine ?? color),
                  })}
                />
              </span>
            </li>
          ))}
        </ul>
      )}
      {state ?? (isNone ? empty : null)}
    </div>
  );
}
