/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf, safeProps, type SafeProps } from '#core/internal';

import { cx } from '../../shared/dom';
import { useLocale } from '../lib/context';
import { lookOf, type LookProps } from '../lib/look';
import { useOwn } from '../lib/useOwn';
import { enCommon } from '../words/wordsCommon';
import { inputOf, type FieldEvent } from './input';
import { percent } from './percent';

import s from './slider.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon);

type RangeProps = Omit<
  SafeProps<'input'>,
  | 'type'
  | 'role'
  | 'list'
  | 'className'
  | 'size'
  | 'style'
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'onInput'
  | 'min'
  | 'max'
  | 'step'
> &
  LookProps & {
    /** The number at the start of the line. Left out, 0. */
    min?: number;
    /** The number at the end of the line. Left out, 100. */
    max?: number;
    /** How far one step goes. Left out, 1. */
    step?: number;
    /** The value in words, with its unit: `(value) => value + ' px'`. Shown, and read. */
    format?: (value: number) => string;
  };

/** The line, and the part of it that is chosen. `loaded` is how far a player has its data. */
export function Track({ from, to, loaded }: { from: number; to: number; loaded?: number }) {
  return (
    <svg
      className={cx(s['track'], loaded !== undefined && s['is-loading'])}
      viewBox="0 0 100 1"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <rect width="100" height="1" />
      {loaded !== undefined && loaded > to ? (
        <rect className={s['loaded']} x={to} width={loaded - to} height="1" />
      ) : null}
      <rect className={s['fill']} x={from} width={Math.max(0, to - from)} height="1" />
    </svg>
  );
}

/** Else the number alone, in the digits of the locale. */
function useFormat(own: RangeProps['format']): (value: number) => string {
  const locale = useLocale(undefined);
  return own ?? ((value) => value.toLocaleString(locale));
}

export type SliderProps = RangeProps & {
  /** What it sets, for screen readers, where no `FormField` or `<label>` names it. */
  label?: string | undefined;
  /** Left out, the control keeps it itself. */
  value?: number;
  /** The value at first, where the app does not keep it. Left out, the middle, as in HTML. */
  defaultValue?: number;
  /** It was moved. Called with the value. */
  onChange?: ((value: number) => void) | undefined;
  /** Given by a `FormField`. */
  invalid?: boolean;
};

/**
 * A value where about right is enough. Put it in a `FormField`, or give it a `label`. For an
 * exact one use `NumberField`.
 */
export function Slider(all: SliderProps) {
  const { min = 0, max = 100, step = 1, format: own, invalid = false, label, ...given } = all;
  const { size, accent, className, style, ...rest } = given;
  const { value: _value, defaultValue: _default, onChange: _onChange, ...props } = rest;
  const { value, change, ref } = useOwn(all, (min + max) / 2);
  const format = useFormat(own);
  return (
    <span ref={ref} {...lookOf(s['slider'], { size, accent, className, style })}>
      <span className={s['rail']}>
        <Track from={0} to={percent(value, min, max)} />
        <input
          {...safeProps(props)}
          className={s['input']}
          type="range"
          {...(label === undefined ? {} : { 'aria-label': label })}
          min={min}
          max={max}
          step={step}
          value={value}
          aria-valuetext={format(value)}
          aria-invalid={invalid ? 'true' : undefined}
          onInput={(e: FieldEvent) => change(Number(inputOf(e)?.value))}
        />
      </span>
      <span className={s['value']} aria-hidden="true">
        {format(value)}
      </span>
    </span>
  );
}

export type RangeSliderProps = Omit<RangeProps, 'id' | 'aria-label'> & {
  /** What the range is of, for screen readers. */
  label: string;
  /** The names of its two ends: `['From', 'To']`. */
  endLabels?: readonly [string, string];
  /** Its two ends. Left out, the control keeps them itself. */
  value?: readonly [number, number];
  /** The two ends at first, where the app does not keep them. Left out, all of it. */
  defaultValue?: readonly [number, number];
  /** One of the ends was moved. Called with both. */
  onChange?: ((value: [number, number]) => void) | undefined;
};

/** A range between two values. One end does not go past the other. */
export function RangeSlider(all: RangeSliderProps) {
  const { label, endLabels, min = 0, max = 100, step = 1, format: own, ...given } = all;
  const { size, accent, className, style, ...rest } = given;
  const { value: _value, defaultValue: _default, onChange: _onChange, ...props } = rest;
  const { value, change, ref } = useOwn<readonly [number, number], [number, number]>(all, [
    min,
    max,
  ]);
  const format = useFormat(own);
  const words = useWords();
  const [low, high] = value;
  const move = (e: FieldEvent, end: 0 | 1): void => {
    const input = inputOf(e);
    if (input === null) return;
    const to = Number(input.value);
    const next = end === 0 ? Math.min(to, high) : Math.max(to, low);
    // Also when the value stays the same, and nothing is drawn again
    input.value = String(next);
    change(end === 0 ? [next, high] : [low, next]);
  };
  const ends = [0, 1] as const;
  return (
    <span
      ref={ref}
      {...lookOf(s['slider'], { size, accent, className, style })}
      role="group"
      aria-label={label}
    >
      <span className={s['rail']}>
        <Track from={percent(low, min, max)} to={percent(high, min, max)} />
        {ends.map((end) => (
          <input
            key={end}
            {...safeProps(props)}
            className={cx(
              s['input'],
              s['is-end'],
              // Both at the far end: the lower one has to be the one that can be taken back
              end === 0 && percent(low, min, max) > 50 && s['is-over'],
            )}
            type="range"
            min={min}
            max={max}
            step={step}
            value={value[end]}
            aria-label={(endLabels ?? [words.from, words.to])[end]}
            aria-valuetext={format(value[end])}
            onInput={(e: FieldEvent) => move(e, end)}
          />
        ))}
      </span>
      <span className={s['value']} aria-hidden="true">
        {format(low)} – {format(high)}
      </span>
    </span>
  );
}
