/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { CalendarIcon } from '#icons';
import { useEffect, useId, useState, type ReactNode } from '#jsx';

import { cx } from '../../shared/dom';
import { IconButton } from '../buttons/button';
import type { PartLabels } from '../forms/partsField';
import { useLocale } from '../lib/context';
import { dataOf, useFieldFocus, type FieldFocus } from '../lib/fieldFocus';
import { lookOf, type LookProps } from '../lib/look';
import { useOwn } from '../lib/useOwn';
import { AUTO, closePopover } from '../overlays/popup';
import { usePopover } from '../overlays/usePopover';
import { enCommon } from '../words/wordsCommon';
import { Calendar, RangeCalendar, type DateRange } from './calendar';
import { DateField } from './dateField';
import type { MonthProps } from './month';
import { RangePresets, type RangePreset } from './rangePresets';

import m from '../../shared/motion.module.css';
import s from './datePicker.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon);

const NONE: PartLabels = {};
const NO_DATES: DateRange = { start: undefined, end: undefined };
const NO_PRESETS: readonly RangePreset[] = [];

type OwnProps = LookProps &
  FieldFocus & {
    /** The name of the button that opens the calendar: `Open the calendar`. */
    openLabel?: string;
    invalid?: boolean;
    required?: boolean;
    disabled?: boolean;
    /** The names of the parts that are typed. Else the browser's words in that language. */
    partLabels?: PartLabels;
  };

/** Fields with a button at the end that opens a calendar. */
function WithCalendar({
  openLabel: ownLabel,
  disabled,
  children,
  renderCalendar,
  look,
  data,
  outer,
  isRange = false,
}: {
  look: LookProps;
  data: ReturnType<typeof dataOf>;
  /** Two dates, which are drawn closer together on a phone. */
  isRange?: boolean;
  outer: { current: HTMLSpanElement | null };
  openLabel: string | undefined;
  disabled: boolean;
  children: ReactNode;
  renderCalendar: (close: () => void) => ReactNode;
}) {
  const words = useWords();
  const openLabel = ownLabel ?? words.openCalendar;
  const id = useId();
  const { ref: popupRef, isOpen, wasOpen } = usePopover('start');
  /** A calendar that opens again begins at what is chosen. */
  const [opened, setOpened] = useState(0);
  useEffect(() => {
    if (!isOpen) return undefined;
    popupRef.current?.querySelector<HTMLElement>('[data-day][tabindex="0"]')?.focus();
    return () => setOpened((count) => count + 1);
  }, [isOpen, popupRef]);
  const close = (): void => closePopover(id);
  const opener: Record<string, string> = { command: 'toggle-popover', commandfor: id };
  return (
    <span ref={outer} {...data} {...lookOf(s['picker'], look)}>
      <span className={cx(s['fields'], isRange && s['is-range'])}>
        {children}
        <IconButton
          size="s"
          {...opener}
          icon={<CalendarIcon />}
          label={openLabel}
          disabled={disabled}
        />
      </span>
      <div
        {...AUTO}
        ref={popupRef}
        className={cx(s['popup'], m['pops'])}
        id={id}
        role="dialog"
        aria-label={openLabel}
      >
        {wasOpen ? <div key={String(opened)}>{renderCalendar(close)}</div> : null}
      </div>
    </span>
  );
}

export type DatePickerProps = MonthProps &
  OwnProps & {
    /** Given by a `FormField`. */
    id?: string;
    'aria-label'?: string;
    'aria-describedby'?: string | undefined;
    /** As `2026-12-22`. `undefined` while there is no whole date. Left out, the control keeps it itself. */
    value?: string | undefined;
    /** The date at first, where the app does not keep it. */
    defaultValue?: string | undefined;
    /** Called with the day, or with `undefined` when it is empty or not typed to its end. */
    onChange?: ((value: string | undefined) => void) | undefined;
    /** Its name in a form that is sent. */
    name?: string;
  };

/** A date to type, or to choose from a calendar. */
export function DatePicker(props: DatePickerProps) {
  const locale = useLocale(props.locale);
  const {
    id,
    openLabel,
    invalid = false,
    required = false,
    disabled = false,
    name,
    size,
    accent,
    className,
    style,
    ...rest
  } = props;
  const { value, change, ref, resets } = useOwn<string | undefined>(props, undefined);
  useFieldFocus(props, ref);
  const {
    value: _value,
    defaultValue: _default,
    onChange: _onChange,
    'aria-label': label,
    'aria-describedby': hint,
    partLabels = NONE,
    ...month
  } = rest;
  return (
    <WithCalendar
      outer={ref}
      look={{ size, accent, className, style }}
      data={dataOf(props)}
      openLabel={openLabel}
      disabled={disabled}
      renderCalendar={(close) => (
        <Calendar
          {...month}
          value={value}
          onChange={(day) => {
            change(day);
            close();
          }}
        />
      )}
    >
      <DateField
        // An unfinished date goes too when the form is set back
        key={String(resets)}
        {...(id === undefined ? {} : { id })}
        {...(name === undefined ? {} : { name })}
        {...{ value, onChange: change, invalid, required, disabled }}
        {...{ partLabels, locale }}
        min={month.min}
        max={month.max}
        aria-label={label}
        aria-describedby={hint}
      />
    </WithCalendar>
  );
}

export type DateRangePickerProps = MonthProps &
  OwnProps & {
    /** The names of the two fields: `['From', 'To']`. */
    endLabels?: readonly [string, string];
    /** A few words below each of the two fields. */
    hints?: readonly [string, string];
    /** The names of the two fields in a form that is sent: `['from', 'to']`. */
    names?: readonly [string, string];
    /** Left out, the control keeps it itself. */
    value?: DateRange;
    /** The dates at first, where the app does not keep them. */
    defaultValue?: DateRange;
    /** Called with both days. One that is missing is `undefined`. */
    onChange?: ((value: DateRange) => void) | undefined;
    /** Periods to choose with one press, beside the calendar: `Last 7 days`, `This month`. */
    presets?: readonly RangePreset[];
    'aria-describedby'?: string | undefined;
  };

/** Two dates to type, or to choose from one calendar. Say what they are for with a `Fieldset`. */
export function DateRangePicker(props: DateRangePickerProps) {
  const locale = useLocale(props.locale);
  const words = useWords();
  const { openLabel, invalid = false, required = false, disabled = false, ...own } = props;
  const { size, accent, className, style, ...rest } = own;
  const { value, change, ref, resets } = useOwn<DateRange>(props, NO_DATES);
  useFieldFocus(props, ref);
  const {
    value: _value,
    defaultValue: _default,
    onChange: _onChange,
    endLabels = [words.from, words.to],
    hints,
    names,
    presets = NO_PRESETS,
    'aria-describedby': hint,
    partLabels = NONE,
    ...month
  } = rest;
  const { start, end } = value;
  const isTurned = start !== undefined && end !== undefined && start > end;
  const field = (key: 'start' | 'end', label: string, name?: string): ReactNode => (
    <DateField
      key={`${key} ${String(resets)}`}
      {...(name === undefined ? {} : { name })}
      {...{ required, disabled, partLabels, locale }}
      invalid={invalid || isTurned}
      min={month.min}
      max={month.max}
      aria-label={label}
      aria-describedby={hint}
      value={value[key]}
      onChange={(day) => change({ start, end, [key]: day })}
    />
  );
  return (
    <WithCalendar
      isRange
      outer={ref}
      look={{ size, accent, className, style }}
      data={dataOf(props)}
      openLabel={openLabel}
      disabled={disabled}
      renderCalendar={(close) => (
        <RangePresets
          presets={presets}
          value={value}
          onChoose={(range) => {
            change(range);
            close();
          }}
        >
          <RangeCalendar
            {...month}
            value={value}
            {...(hints === undefined ? {} : { hints })}
            onChange={(range) => {
              change(range);
              close();
            }}
          />
        </RangePresets>
      )}
    >
      {field('start', endLabels[0], names?.[0])}
      <span className={s['dash']} aria-hidden="true">
        –
      </span>
      {field('end', endLabels[1], names?.[1])}
    </WithCalendar>
  );
}
