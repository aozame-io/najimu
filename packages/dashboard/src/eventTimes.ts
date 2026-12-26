/** How an event timeline writes its times, in the form of a country. */
import { dateFormat, numberFormat } from '#core/internal';
import { MS_A_DAY } from '#ui/internal';

import { msOf, startOf, type Slots } from './eventRows';

type Stretch = { start: number; end: number; isEmpty: boolean };

export type EventTimes = {
  /** The time of an event, with its day where a row is a week. Undefined for a whole day that the row names. */
  clock: (at: string) => string | undefined;
  /** `9:00`, `Tue, Dec 22`, `Dec 20 – 26`, or for an empty stretch `10:00 – 14:00`. */
  rowName: (row: Stretch) => string;
  /** The day an hour is in, as a heading. */
  dateOf: (slot: number) => string;
  count: (count: number) => string;
};

/** `withYear` where the rows are in more than one year. */
export function eventTimes(locale: string, slots: Slots, withYear: boolean): EventTimes {
  const { unit } = slots;
  const timeZone = 'UTC';
  const year = withYear ? 'numeric' : undefined;
  const clock = dateFormat(locale, { timeZone, hour: 'numeric', minute: '2-digit' });
  const day = dateFormat(locale, {
    timeZone,
    year,
    month: 'short',
    day: 'numeric',
    weekday: 'short',
  });
  const days = dateFormat(locale, { timeZone, year, month: 'short', day: 'numeric' });
  const hours = dateFormat(locale, {
    timeZone,
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
  const number = numberFormat(locale, {});

  return {
    clock: (at) => {
      const hasTime = at.includes('T');
      if (unit === 'week') return (hasTime ? hours : days).format(msOf(at));
      return hasTime ? clock.format(msOf(at)) : undefined;
    },
    rowName: ({ start, end, isEmpty }) => {
      const from = startOf(start, slots);
      if (unit === 'week') return days.formatRange(from, startOf(end, slots).getTime() - MS_A_DAY);
      if (unit === 'day') {
        return end - start > 1 ? days.formatRange(from, startOf(end - 1, slots)) : day.format(from);
      }
      if (!isEmpty) return clock.format(from);
      const to = startOf(end, slots);
      // Midnight at its end is still the same day
      const isOneDay =
        Math.floor(from.getTime() / MS_A_DAY) === Math.floor((to.getTime() - 1) / MS_A_DAY);
      if (!isOneDay) return hours.formatRange(from, to);
      return `${clock.format(from)} – ${clock.format(to)}`;
    },
    dateOf: (slot) => day.format(startOf(slot, slots)),
    count: (count) => number.format(count),
  };
}
