/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useMemo } from '#jsx';

import { Select } from '../forms/field';
import type { FieldEvent } from '../forms/input';
import { addMonths } from './calendars';
import { monthWords, yearsBetween } from './timeSteps';

import s from './calendar.module.css';

type MonthJumpProps = {
  /** A day of the month that shows. */
  at: string;
  min: string;
  max: string;
  locale: string;
  onJump: (day: string) => void;
};

const numberOf = (e: FieldEvent): number =>
  e.currentTarget instanceof HTMLSelectElement ? Number(e.currentTarget.value) : 0;

/** The month and the year of a calendar as lists of the browser. */
export function MonthJump({ at, min, max, locale, onJump }: MonthJumpProps) {
  const words = useMemo(() => monthWords(locale), [locale]);
  const [year = 0, month = 0] = at.split('-').map(Number);
  const go = (toYear: number, toMonth: number): void =>
    onJump(addMonths(at, (toYear - year) * 12 + toMonth - month));
  const isOff = (one: number): boolean => {
    const text = `${at.slice(0, 5)}${String(one).padStart(2, '0')}`;
    return text < min.slice(0, 7) || text > max.slice(0, 7);
  };
  const months = (
    <Select
      key="month"
      size="s"
      aria-label={words.names.month}
      value={String(month)}
      onChange={(e: FieldEvent) => go(year, numberOf(e))}
    >
      {words.months.map((title, i) => (
        <option key={title} value={String(i + 1)} disabled={isOff(i + 1)}>
          {title}
        </option>
      ))}
    </Select>
  );
  const years = (
    <Select
      key="year"
      size="s"
      aria-label={words.names.year}
      value={String(year)}
      onChange={(e: FieldEvent) => go(numberOf(e), month)}
    >
      {yearsBetween(min.slice(0, 7), max.slice(0, 7)).map((one) => (
        <option key={one} value={String(one)}>
          {words.year(one)}
        </option>
      ))}
    </Select>
  );
  return <span className={s['jump']}>{words.isYearFirst ? [years, months] : [months, years]}</span>;
}
