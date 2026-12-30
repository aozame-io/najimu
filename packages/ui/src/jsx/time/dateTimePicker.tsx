/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { useState } from '#jsx';

import { cx } from '../../shared/dom';
import { FormValue } from '../forms/formValue';
import type { PartLabels } from '../forms/partsField';
import { useLocale } from '../lib/context';
import { dataOf, useFieldFocus } from '../lib/fieldFocus';
import { lookOf } from '../lib/look';
import { useOwn } from '../lib/useOwn';
import { TimeField } from './dateField';
import { DatePicker, type DatePickerProps } from './datePicker';
import { enTime } from './wordsTime';

import s from './datePicker.module.css';

const useWords = /* @__PURE__ */ wordsOf(enTime);

const NONE: PartLabels = {};

export type DateTimePickerProps = Omit<
  DatePickerProps,
  'value' | 'defaultValue' | 'onChange' | 'min' | 'max'
> & {
  /**
   * As `2026-12-22T09:30`, the time where the user is or where the thing happens: it has no time zone.
   * `undefined` until both the day and the time are there. Left out, the control keeps it itself.
   */
  value?: string | undefined;
  /** The day and the time at first, where the app does not keep them. */
  defaultValue?: string | undefined;
  /** Called with the day and the time, or with `undefined` while a part is missing. */
  onChange?: ((value: string | undefined) => void) | undefined;
  /** The first and the last that can be chosen: `2026-12-22T09:00`, or a day for all of it. */
  min?: string | undefined;
  /** The last that can be chosen, as in `min`. */
  max?: string | undefined;
  /** How far apart the times are, in seconds. Under 60, there are seconds in the field too. */
  step?: number;
};

type Parts = { day: string | undefined; time: string | undefined };

/** The two halves. A text with a time zone is none: the time in it is another one here. */
function partsOf(value: string | undefined): Parts {
  const found = /^(?<day>\d{4}-\d{2}-\d{2})T(?<time>\d{2}:\d{2}(?::\d{2})?)$/u.exec(value ?? '');
  return { day: found?.groups?.['day'], time: found?.groups?.['time'] };
}

/** Whether it is before `min` or after `max`. A day as `max` counts to its end. */
const isOutside = (value: string, min: string | undefined, max: string | undefined): boolean =>
  (min !== undefined && value < min) || (max !== undefined && value.slice(0, max.length) > max);

/** A day with a time: to type, or the day from a calendar. When a meeting begins, when a post goes out. */
export function DateTimePicker(props: DateTimePickerProps) {
  const { value: _value, defaultValue: _default, onChange: _onChange, ...given } = props;
  // They are of both fields together
  const { ref: _ref, onFocus: _onFocus, onBlur: _onBlur, ...own } = given;
  const { id, name, step, min, max, size, accent, className, style, ...rest } = own;
  const { 'aria-label': label, 'aria-describedby': hint, partLabels = NONE, ...picker } = rest;
  const { invalid = false, required = false, disabled = false } = props;
  const locale = useLocale(props.locale);
  const words = useWords();
  const { value, change, ref, resets } = useOwn<string | undefined>(props, undefined);
  useFieldFocus(props, ref);
  /** One of the two while the other is missing: the app is told `undefined` until then. */
  const [half, setHalf] = useState<Parts & { resets: number }>({
    day: undefined,
    time: undefined,
    resets,
  });
  const now = value === undefined && half.resets === resets ? half : partsOf(value);
  const choose = (next: Partial<Parts>): void => {
    const { day, time } = { day: now.day, time: now.time, ...next };
    const isWhole = day !== undefined && time !== undefined;
    setHalf({ day: isWhole ? undefined : day, time: isWhole ? undefined : time, resets });
    change(isWhole ? `${day}T${time}` : undefined);
  };
  const isInvalid = invalid || (value !== undefined && isOutside(value, min, max));
  const both = { required, disabled, partLabels, invalid: isInvalid, locale };
  return (
    <span
      ref={ref}
      {...dataOf(props)}
      {...lookOf(s['date-time'], { size, accent, className, style })}
      role="group"
      aria-label={label}
      aria-labelledby={id === undefined || label !== undefined ? undefined : `${id}-label`}
    >
      <DatePicker
        key={`day ${String(resets)}`}
        {...picker}
        {...both}
        {...(id === undefined ? {} : { id })}
        {...(label === undefined ? {} : { 'aria-label': label })}
        aria-describedby={hint}
        min={min?.slice(0, 10)}
        max={max?.slice(0, 10)}
        value={now.day}
        onChange={(day) => choose({ day })}
      />
      <TimeField
        key={`time ${String(resets)}`}
        {...both}
        {...(step === undefined ? {} : { step })}
        aria-label={cx(words.time, label)}
        value={now.time}
        onChange={(time) => choose({ time })}
      />
      <FormValue name={name} value={value ?? ''} disabled={disabled} />
    </span>
  );
}
