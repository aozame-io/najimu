/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useLocale } from '#core';
import { safeHref } from '#core/internal';
import type { ReactElement } from '#jsx';

import { cx, styleOf } from '../shared/cx';
import {
  leastOf,
  mostOf,
  singleOf,
  STEPS,
  stepOf,
  writerOf,
  type ChartColor,
  type ChartFormat,
} from '../shared/data';
import { inLevels, levelOf, toneColor, type ChartLevel } from '../shared/levels';
import { busyOf, isShown, stateOf, type StateProps } from '../shared/state';
import { TAPPED } from '../shared/tapped';
import { useQuiet } from '../shared/useQuiet';

// The chart colors, which are no class
import '../shared/colors.module.css';
import chart from '../shared/chart.module.css';
import s from './hostMap.module.css';

export type HostMapItem = {
  /** Its name: `web-01`. */
  label: string;
  /** The number of now. `null` when nothing is heard of it: its field is dashed. */
  value: number | null;
  /** The address of its page. The field is then a link. */
  href?: string;
};

export type HostMapGroup = {
  /** What these have in common: `Tokyo`. */
  label: string;
  /** The hosts in this group. */
  items: readonly HostMapItem[];
};

export type HostMapProps = StateProps & {
  /** What the chart shows, in a few words: its name for screen readers. */
  label: string;
  /** The things that are watched, such as hosts or containers, by what they have in common. */
  groups: readonly HostMapGroup[];
  /** From where on a number is good, high or too high. Left out, the colors go from light to strong in five steps. */
  levels?: readonly ChartLevel[];
  /** The number with the lightest color. Left out, the smallest there is. Not with `levels`. */
  min?: number;
  /** The number with the strongest color. Left out, the largest there is. Not with `levels`. */
  max?: number;
  /** One of the eight chart colors by its number, or any CSS color. Left out, the main color of the app. Not with `levels`. */
  color?: ChartColor;
  /** How numbers are written: options of `Intl.NumberFormat`, or a function. */
  format?: ChartFormat;
  /** A locale for the numbers, such as `de-DE`. Left out, that of `UiProvider`, then of the page. */
  locale?: string;
  /** For its place on the page, such as the width. */
  className?: string | undefined;
};

const NONE: readonly never[] = [];

/**
 * Many equal things at once, a small field for each: the hosts of a data center by how busy they are.
 * It is for finding the few that are not as the others. The name and the number of a field show at the
 * pointer and at the focus, and screen readers read them as a list.
 */
export function HostMap({
  label,
  groups,
  levels: given = NONE,
  min,
  max,
  color,
  format,
  className,
  empty,
  ...own
}: HostMapProps) {
  const locale = useLocale(own.locale);
  const figureRef = useQuiet(chart['is-quiet']);
  const isNone = groups.every(({ items }) => items.length === 0);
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

  const write = writerOf(locale, format);
  const levels = inLevels(given);
  const known = groups.flatMap(({ items }) => items.flatMap(({ value }) => value ?? []));
  const low = min ?? (known.length === 0 ? 0 : leastOf(known));
  const high = max ?? (known.length === 0 ? 0 : mostOf(known));
  const field = ({ label: name, value, href }: HostMapItem, at: number): ReactElement => {
    const level = value === null ? undefined : levelOf(levels, value);
    const isStepped = value !== null && levels.length === 0;
    const look = {
      className: cx(
        s['field'],
        value === null && s['is-gap'],
        isStepped && s[`is-${stepOf(value, low, high)}`],
        level && s[`is-${level.tone}`],
      ),
      style: level === undefined ? undefined : styleOf({ '--mark': toneColor(level.tone) }),
    };
    // The same words are the text of the field and, at the pointer, what is written beside it
    const inside = (
      <span className={cx(chart['tip'], s['tip'])}>
        {name} {value === null ? '–' : write(value)}
        {level === undefined ? null : ` ${level.label}`}
      </span>
    );
    return (
      <li key={at} className={s['place']}>
        {href === undefined ? (
          <span {...look}>{inside}</span>
        ) : (
          <a {...look} {...safeHref(href)}>
            {inside}
          </a>
        )}
      </li>
    );
  };
  return (
    <figure ref={figureRef} {...about} {...TAPPED}>
      <div className={s['groups']}>
        {groups.map(({ label: name, items }, at) => (
          // oxlint-disable-next-line react/no-array-index-key -- two groups may have the same name
          <div key={at} className={s['group']}>
            <div className={s['name']} aria-hidden="true">
              {name} <span className={s['count']}>{items.length}</span>
            </div>
            <ul className={s['fields']} aria-label={name}>
              {items.map(field)}
            </ul>
          </div>
        ))}
      </div>
      {levels.length > 0 ? (
        <ul className={chart['legend']}>
          {levels.map(({ from, label: name, tone }) => (
            <li key={from} className={chart['entry']}>
              <span
                className={cx(s['sample'], s[`is-${tone}`])}
                style={styleOf({ '--mark': toneColor(tone) })}
              />
              {name}
            </li>
          ))}
        </ul>
      ) : (
        <div className={s['scale']} aria-hidden="true">
          {write(low)}
          {Array.from({ length: STEPS }, (_, at) => (
            <span key={at} className={cx(s['sample'], s[`is-${at + 1}`])} />
          ))}
          {write(high)}
        </div>
      )}
      {state}
    </figure>
  );
}
