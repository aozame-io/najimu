/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useRef } from '#jsx';

import { cx } from '../../shared/dom';
import { TextField } from '../forms/field';
import { inputOf, keepTyped, type FieldEvent } from '../forms/input';
import { PartsField, type PartsProps } from '../forms/partsField';
import { digitsIn, type Typing } from '../forms/typing';
import { localeTag, useGivenLocale } from '../lib/context';
import { useFieldFocus } from '../lib/fieldFocus';
import { useOwn } from '../lib/useOwn';
import { calendarOf } from './calendars';
import { typedDate, typedLocale } from './dateParts';
import { typedTime } from './timeParts';

import s from './dateField.module.css';

type Digits = ReturnType<typeof digitsIn>;
const known = new Map<string, { typing: Typing; digits: Digits }>();
/** What a locale has does not change, and is asked for with every letter that is typed. */
function once(key: string, locale: string, make: () => Typing) {
  const it = known.get(key) ?? { typing: make(), digits: digitsIn(locale) };
  known.set(key, it);
  return it;
}

/** The browser's own field, in the order of the user's own settings. */
function BrowserField({
  type,
  onChange,
  className,
  partLabels: _labels,
  value,
  defaultValue,
  isKept,
  ref,
  onFocus,
  onBlur,
  ...props
}: PartsProps & {
  type: 'date' | 'time';
  step?: number | undefined;
  autoComplete?: string;
  isKept: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  useFieldFocus({ ref, onFocus, onBlur }, input);
  return (
    <TextField
      {...props}
      ref={input}
      type={type}
      className={cx(s['date'], className)}
      // Where the app does not keep the value the browser does, and sets it back with its form
      {...(isKept ? { value: value ?? '' } : { defaultValue: defaultValue ?? '' })}
      onInput={(e: FieldEvent) => {
        const typed = inputOf(e);
        if (typed === null) return;
        keepTyped(typed);
        onChange?.(typed.value === '' ? undefined : typed.value);
      }}
    />
  );
}

export type DateFieldProps = PartsProps & {
  /**
   * The language and the country that say how the date is typed: `de-DE`. With `-u-ca-` also in which
   * calendar: `ja-JP-u-ca-japanese`. Left out, it is that of the provider. Without
   * either it is the browser's own field.
   */
  locale?: string;
  /** The browser's own field, in the order the user has set, with the picker a phone has for it. */
  native?: boolean;
  /** `bday` lets the browser fill in the birthday. */
  autoComplete?: 'bday' | 'off';
};

const BIRTHDAY = { year: 'bday-year', month: 'bday-month', day: 'bday-day' };

/**
 * A date to type, part by part. For a day that is known, such as a birthday. To look at the
 * weekdays, use `DatePicker`. The value is `2026-12-22` in every language.
 */
export function DateField(all: DateFieldProps) {
  const { locale: own, native = false, autoComplete = 'off', ...props } = all;
  const given = useGivenLocale();
  const locale = localeTag(own) ?? given;
  const { value, change, ref, resets } = useOwn<string | undefined>(props, undefined);
  if (native || locale === undefined)
    return (
      <BrowserField {...props} isKept={'value' in props} type="date" autoComplete={autoComplete} />
    );
  const typed = typedLocale(locale);
  const parts = once(`date ${typed}`, typed, () => typedDate(typed));
  // The browser knows the Gregorian birthday only
  const isFilled = autoComplete === 'bday' && calendarOf(typed) === 'gregory';
  return (
    <PartsField
      // What is typed so far is in the digits of the language: another one begins anew
      key={`${typed} ${String(resets)}`}
      {...props}
      {...parts}
      value={value}
      onChange={change}
      groupRef={ref}
      locale={typed}
      autoFill={isFilled ? BIRTHDAY : undefined}
    />
  );
}

export type TimeFieldProps = PartsProps & {
  /** The language and the country that say whether there are 12 or 24 hours. As in `DateField`. */
  locale?: string;
  /** The browser's own field, as in `DateField`. */
  native?: boolean;
  /** How far apart the times are, in seconds. Under 60, there are seconds in the field too. */
  step?: number;
};

/** A time of the day to type. The value is `09:30` in every language. */
export function TimeField(all: TimeFieldProps) {
  const { locale: own, native = false, step, ...props } = all;
  const given = useGivenLocale();
  const locale = localeTag(own) ?? given;
  const { value, change, ref, resets } = useOwn<string | undefined>(props, undefined);
  if (native || locale === undefined)
    return <BrowserField {...props} isKept={'value' in props} type="time" step={step} />;
  const hasSeconds = step !== undefined && step < 60;
  const parts = once(`time ${String(hasSeconds)} ${locale}`, locale, () =>
    typedTime(locale, hasSeconds),
  );
  return (
    <PartsField
      key={`${locale} ${String(resets)}`}
      {...props}
      {...parts}
      value={value}
      onChange={change}
      groupRef={ref}
      locale={locale}
    />
  );
}
