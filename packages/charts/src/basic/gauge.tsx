/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useLocale } from '#core';

import { cx, styleOf } from '../shared/cx';
import { singleOf, writerOf, type ChartFormat } from '../shared/data';
import { inLevels, levelOf, toneColor, type ChartLevel } from '../shared/levels';

// The chart colors, which are no class
import '../shared/colors.module.css';
import s from './gauge.module.css';

export type GaugeProps = {
  /** What is measured, in a few words. It is written below the number. */
  label: string;
  /** The number of now. `null` when nothing was measured: a dash stands in its place. */
  value: number | null;
  /** Where the arc starts. Left out, 0. */
  min?: number;
  /** Where the arc ends: all there is, or the most that is expected. */
  max: number;
  /** From where on a number is good, high or too high. The arc has the color of its level, and the word is below the number. */
  levels?: readonly ChartLevel[];
  /** How numbers are written: options of `Intl.NumberFormat`, or a function. */
  format?: ChartFormat;
  /** A locale for the numbers, such as `de-DE`. Left out, that of `UiProvider`, then of the page. */
  locale?: string;
  /** For its place on the page, such as the width. */
  className?: string | undefined;
};

/** The arc is three quarters of a circle of this radius, open at the bottom. */
const ARC = 'M21.72 78.28A40 40 0 1 1 78.28 78.28';
/** The same a little farther out, for the levels. */
const OUTER = 'M16.77 83.23A47 47 0 1 1 83.23 83.23';
/** The space between two levels, in percent of the arc. */
const GAP = 0.6;

const short = (value: number): number => Number(value.toFixed(2));

/**
 * One number between the least and the most it can be, as an arc: a processor in use, a pool of
 * connections. Around it are the levels, so that the way to the next one is seen. For several of them
 * below each other, `BarList` with `max` takes less room.
 */
export function Gauge({
  label,
  value,
  min = 0,
  max,
  levels: given = NONE,
  format,
  className,
  ...own
}: GaugeProps) {
  const locale = useLocale(own.locale);
  const write = writerOf(locale, format);
  const known = value !== null && Number.isFinite(value) ? value : null;
  const partOf = (one: number): number =>
    max > min ? Math.min(100, Math.max(0, ((one - min) / (max - min)) * 100)) : 0;
  const levels = inLevels(given);
  const level = known === null ? undefined : levelOf(levels, known);
  const part = known === null ? 0 : partOf(known);
  const text = known === null ? '–' : write(known);
  return (
    <div
      className={cx(s['gauge'], className)}
      role="meter"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={known === null ? min : Math.min(max, Math.max(min, known))}
      aria-valuetext={level === undefined ? text : `${text}, ${level.label}`}
    >
      <div className={s['dial']} aria-hidden="true">
        <svg className={s['drawing']} viewBox="0 0 100 86">
          <path className={s['track']} d={ARC} />
          {part === 0 ? null : (
            <path
              className={s['arc']}
              d={ARC}
              pathLength="100"
              style={styleOf({
                strokeDasharray: `${short(part)} 200`,
                '--mark': level === undefined ? singleOf(undefined) : toneColor(level.tone),
              })}
            />
          )}
          {levels.map(({ from, label: name, tone }, at) => {
            const [start, end] = [partOf(from), partOf(levels[at + 1]?.from ?? max)];
            return end <= start ? null : (
              <path
                key={`${from} ${name}`}
                className={s['level']}
                d={OUTER}
                pathLength="100"
                style={styleOf({
                  strokeDasharray: `${short(Math.max(0, end - start - GAP))} 200`,
                  strokeDashoffset: String(short(-start)),
                  '--mark': toneColor(tone),
                })}
              />
            );
          })}
        </svg>
        <div className={s['middle']}>
          <span className={s['value']}>{text}</span>
          {level === undefined ? null : <span>{level.label}</span>}
        </div>
        <div className={s['ends']}>
          <span>{write(min)}</span>
          <span>{write(max)}</span>
        </div>
      </div>
      <div className={s['label']} aria-hidden="true">
        {label}
      </div>
    </div>
  );
}

const NONE: readonly never[] = [];
