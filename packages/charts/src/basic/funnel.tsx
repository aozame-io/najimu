/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useLocale } from '#core';

import { cx, styleOf } from '../shared/cx';
import { partOf, singleOf, writerOf, type ChartFormat, type ChartItem } from '../shared/data';
import { busyOf, isShown, stateOf, type StateProps } from '../shared/state';
import { useNumberWords } from '../words';

// The chart colors, which are no class
import '../shared/colors.module.css';
import s from './funnel.module.css';

export type FunnelProps = StateProps & {
  /** What the steps lead to, in a few words: the name of the list for screen readers. */
  label: string;
  /** The steps in their order, with how many got there. */
  items: readonly ChartItem[];
  /** How numbers are written: options of `Intl.NumberFormat`, or a function. */
  format?: ChartFormat;
  /** A locale for the numbers, such as `de-DE`. Left out, that of `UiProvider`, then of the page. */
  locale?: string;
  /** For its place on the page, such as the width. */
  className?: string | undefined;
};

/**
 * How many go on from step to step: from the first page to the paid order. Between two steps stands
 * how many of the one before went on, which is what to look at. All of it is text, also without script.
 */
export function Funnel({ label, items, format, className, empty, ...own }: FunnelProps) {
  const locale = useLocale(own.locale);
  const words = useNumberWords();
  const isNone = items.length === 0;
  const state = stateOf(own, isNone);
  const write = writerOf(locale, format);
  const writeShare = writerOf(locale, { style: 'percent', maximumFractionDigits: 1 });
  const first = partOf(items[0]?.value ?? 0);
  // More than at the first step can happen, when people come in later. No bar is wider than its place
  const most = items.reduce((all, { value }) => Math.max(all, partOf(value)), 0);
  return (
    <div className={cx(s['funnel'], className)} aria-busy={busyOf(own)}>
      {isNone && (state !== null || isShown(empty)) ? null : (
        <ol className={s['steps']} aria-label={label}>
          {items.map(({ label: name, value, color }, at) => {
            const before = partOf(items[at - 1]?.value ?? 0);
            return (
              // oxlint-disable-next-line react/no-array-index-key -- two steps may have the same name
              <li key={at} className={s['step']}>
                {at === 0 ? null : (
                  <span className={s['between']}>
                    <svg className={s['arrow']} viewBox="0 0 12 12" aria-hidden="true">
                      <path d="M6 1.5v9M2.5 7L6 10.5L9.5 7" />
                    </svg>
                    {before === 0 ? '–' : words.chartOfBefore(writeShare(partOf(value) / before))}
                  </span>
                )}
                <span className={s['name']}>{name}</span>{' '}
                <span className={s['value']}>{write(value)}</span>{' '}
                <span className={s['share']}>
                  {first === 0 ? '–' : writeShare(partOf(value) / first)}
                </span>
                <span className={s['track']} aria-hidden="true">
                  <span
                    className={s['bar']}
                    style={styleOf({
                      width: `${most === 0 ? 0 : Number(((partOf(value) / most) * 100).toFixed(2))}%`,
                      '--mark': singleOf(color),
                    })}
                  />
                </span>
              </li>
            );
          })}
        </ol>
      )}
      {state ?? (isNone ? empty : null)}
    </div>
  );
}
