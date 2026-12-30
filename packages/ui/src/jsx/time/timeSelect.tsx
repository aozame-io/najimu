/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useMemo, useState } from '#jsx';

import { cx } from '../../shared/dom';
import { Select, type SelectProps } from '../forms/field';
import { FormValue } from '../forms/formValue';
import type { FieldEvent } from '../forms/input';
import { useLocale } from '../lib/context';
import { dataOf, useFieldFocus, type FieldFocus } from '../lib/fieldFocus';
import { lookOf, type LookProps } from '../lib/look';
import { useOwn } from '../lib/useOwn';
import { monthWords, partsOfMonth, timesBetween, timeWords, yearsBetween } from './timeSteps';

import s from './timeSelect.module.css';

const valueOf = (e: FieldEvent): string =>
  e.currentTarget instanceof HTMLSelectElement ? e.currentTarget.value : '';

export type TimeSelectProps = Omit<
  SelectProps,
  | 'children'
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'min'
  | 'max'
  | 'multiple'
  | 'role'
  | 'ref'
  | 'onFocus'
  | 'onBlur'
> &
  FieldFocus & {
    /** The chosen time, as `09:30` in every language. Left out, the list keeps it itself. */
    value?: string | undefined;
    /** The time that is chosen at first, where the app does not keep it. */
    defaultValue?: string | undefined;
    /** Gets the time as in `value`, and `undefined` for the `placeholder`. */
    onChange?: ((value: string | undefined) => void) | undefined;
    /** The first and the last time of the list: `09:00`, `18:00`. */
    min?: string;
    /** The last time of the list. */
    max?: string;
    /** How far apart the times are, in minutes. */
    step?: number;
    /** Shown while no time is chosen: `Choose a time`. Without it, the first time is chosen. */
    placeholder?: string;
    /** The language and the country that say whether there are 12 or 24 hours. */
    locale?: string;
  };

/**
 * A time of the day out of a list of the browser: an opening hour, a slot to book. For any time to
 * the minute, use `TimeField`. Give it an `id` with a `<label>`, or an `aria-label`.
 */
export function TimeSelect(all: TimeSelectProps) {
  const { min = '00:00', max = '23:59', step = 30, placeholder, locale: given, ...rest } = all;
  const { value: _value, defaultValue: _default, onChange: _onChange, ...own } = rest;
  const { ref: _ref, onFocus: _onFocus, onBlur: _onBlur, ...props } = own;
  const locale = useLocale(given);
  const words = useMemo(() => timeWords(locale), [locale]);
  const times = useMemo(() => timesBetween(min, max, step), [min, max, step]);
  // Kept here and not by the browser: Preact knows no `defaultValue` of a list
  const { value, change, ref } = useOwn<string | undefined, string | undefined, HTMLSelectElement>(
    all,
    undefined,
  );
  useFieldFocus(all, ref);
  return (
    <Select
      {...props}
      ref={ref}
      value={value ?? ''}
      onChange={(e: FieldEvent) => change(valueOf(e) || undefined)}
    >
      {placeholder === undefined ? null : <option value="">{placeholder}</option>}
      {times.map((time) => (
        <option key={time} value={time}>
          {words(time)}
        </option>
      ))}
    </Select>
  );
}

export type MonthSelectProps = LookProps &
  FieldFocus & {
    /** Given by a `FormField`, whose label then names both lists. */
    id?: string;
    'aria-label'?: string | undefined;
    'aria-describedby'?: string | undefined;
    invalid?: boolean;
    required?: boolean;
    disabled?: boolean;
    /** Its name in a form that is sent, with the value as in `value`. */
    name?: string;
    /**
     * The chosen month, as `2026-03` in every language. Undefined while one of the two is not chosen.
     * Left out, the control keeps it itself.
     */
    value?: string | undefined;
    /** The month that is chosen at first, where the app does not keep it. */
    defaultValue?: string | undefined;
    /** Called with the month, `2026-12`, or with `undefined` while a part is missing. */
    onChange?: ((value: string | undefined) => void) | undefined;
    /** The first and the last month to choose: `2020-01`, `2030-12`. Their years are the list of years. */
    min: string;
    /** The last month to choose. */
    max: string;
    /** The language that says the names of the months, and whether the year comes first. */
    locale?: string;
  };

/**
 * A month of a year, from two lists of the browser: the month a card ends, a month to report on. For
 * a day, use `DatePicker`.
 */
export function MonthSelect(all: MonthSelectProps) {
  const { value, change, ref, resets } = useOwn<string | undefined>(all, undefined);
  useFieldFocus(all, ref);
  const {
    id,
    invalid = false,
    required = false,
    disabled = false,
    name,
    min,
    max,
    locale: own,
    size,
    accent,
    className,
    style,
    ...props
  } = all;
  const locale = useLocale(own);
  const words = useMemo(() => monthWords(locale), [locale]);
  // What is chosen while the other of the two is not
  const [half, setHalf] = useState(() => ({ ...partsOfMonth(value), resets }));
  // A whole one is not half: the app took it away
  const isHalf =
    value === undefined && half.resets === resets && (half.year === '' || half.month === '');
  const now = isHalf ? { year: half.year, month: half.month } : partsOfMonth(value);
  const choose = (part: 'year' | 'month', next: string): void => {
    const year = part === 'year' ? next : now.year;
    const month = part === 'month' ? next : now.month;
    setHalf({ year, month, resets });
    change(year === '' || month === '' ? undefined : `${year}-${month}`);
  };
  const label = props['aria-label'];
  const order = words.isYearFirst ? (['year', 'month'] as const) : (['month', 'year'] as const);
  const shared = (part: 'year' | 'month') => ({
    id: order[0] === part ? id : undefined,
    'aria-label': cx(words.names[part], label),
    'aria-labelledby':
      id === undefined || label !== undefined ? undefined : `${id}-${part} ${id}-label`,
    'aria-describedby': order[0] === part ? props['aria-describedby'] : undefined,
    invalid,
    required,
    disabled,
    size,
    accent,
    value: now[part],
    onChange: (e: FieldEvent) => choose(part, valueOf(e)),
  });
  const outOfRange = (month: string): boolean => {
    const at = `${now.year}-${month}`;
    return now.year !== '' && (at < min || at > max);
  };
  const lists = {
    year: (
      <Select key="year" {...shared('year')}>
        <option value="">{words.names.year}</option>
        {yearsBetween(min, max).map((year) => (
          <option key={year} value={String(year)}>
            {words.year(year)}
          </option>
        ))}
      </Select>
    ),
    month: (
      <Select key="month" {...shared('month')}>
        <option value="">{words.names.month}</option>
        {words.months.map((title, i) => {
          const month = String(i + 1).padStart(2, '0');
          return (
            <option key={month} value={month} disabled={outOfRange(month)}>
              {title}
            </option>
          );
        })}
      </Select>
    ),
  };
  return (
    <span ref={ref} {...dataOf(all)} {...lookOf(s['month-select'], { className, style })}>
      {order.map((part) => {
        const list = lists[part];
        // Named by itself and by the label of the field: "Month, Card ends"
        return id === undefined || label !== undefined ? (
          list
        ) : (
          <span
            key={part}
            id={`${id}-${part}`}
            className={s['named']}
            aria-label={words.names[part]}
          >
            {list}
          </span>
        );
      })}
      <FormValue name={name} value={value ?? ''} disabled={disabled} />
    </span>
  );
}
