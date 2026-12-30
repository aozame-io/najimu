/** What a filter asks for, in words: for the labels of a `FilterBar`. */
import { dateFormat, numberFormat } from '#core/internal';

import type { FilterWords } from '../words/wordsFilter';
import type { FilterKind } from './tableFilter';
import type { Filter } from './tableRows';

type Words = Pick<FilterWords, 'sinceDay' | 'untilDay'>;

export type FilterField = {
  /** As the `id` of a column of a `DataTable`, or of what `filterRows` gets. */
  id: string;
  /** The name of the field. */
  title: string;
  /** How it is filtered: a text, a range of numbers or of days, or choices to tick. */
  filter: FilterKind;
};

function daysText(from: string, to: string, words: Words, locale: string): string {
  const format = dateFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' });
  const say = (day: string): string => {
    const date = new Date(`${day}T00:00:00Z`);
    return Number.isNaN(date.getTime()) ? day : format.format(date);
  };
  if (to === '') return words.sinceDay(say(from));
  if (from === '') return words.untilDay(say(to));
  return from === to ? say(from) : `${say(from)} – ${say(to)}`;
}

function numbersText(min: number | undefined, max: number | undefined, locale: string): string {
  const format = numberFormat(locale, { maximumFractionDigits: 20 });
  if (max === undefined) return min === undefined ? '' : `≥ ${format.format(min)}`;
  if (min === undefined) return `≤ ${format.format(max)}`;
  return min === max ? format.format(min) : `${format.format(min)} – ${format.format(max)}`;
}

/** `Open, Closed`, `≥ 10`, `“tea”`. Only for a filter that asks for something. */
export function filterText(
  { filter: kind }: FilterField,
  filter: Filter,
  words: Words,
  locale: string,
): string {
  if ('text' in filter) return `“${filter.text.trim()}”`;
  if ('values' in filter) {
    const options = typeof kind === 'string' ? [] : kind;
    return filter.values
      .map((value) => options.find(({ id }) => id === value)?.title ?? value)
      .join(', ');
  }
  if ('from' in filter || 'to' in filter)
    return daysText(filter.from ?? '', filter.to ?? '', words, locale);
  return 'min' in filter || 'max' in filter ? numbersText(filter.min, filter.max, locale) : '';
}
