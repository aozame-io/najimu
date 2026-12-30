/** The timeline of many events by the week, with the newest on top, and with notes at the end of its rows. */
import { afterEach, describe, expect, test } from 'bun:test';

import { flush, setupDom } from '../../../tests/support/dom';
import { all, clear, draw, one } from '../../../tests/support/stage';
import type { EventSpan, EventTimelineProps, TimelineEvent } from '../src/index';

setupDom();
const ui = await import('../src/index');
const { eventRows, slotsOf, startOf } = await import('../src/timeline/eventRows');

afterEach(clear);

const event = (at: string): TimelineEvent => ({ id: at, at, title: `At ${at}` });
const show = async (props: Partial<EventTimelineProps>): Promise<void> => {
  draw(ui.EventTimeline, { label: 'Events', events: [], ...props });
  await flush();
};
/** What is read of each row, with one space between the words. */
const rows = (): string[] =>
  all('ol > li').map((el) => el.textContent.replaceAll(/\s+/gu, ' ').trim());

const NINE = event('2026-12-22T09:10');
const EVENING = event('2026-12-22T17:00');

describe('the weeks', () => {
  const props = {
    unit: 'week',
    events: [event('2026-12-20'), event('2026-12-21T09:30'), event('2027-01-12')],
  } as const;
  const names = (): string[] => rows().map((row) => row.replace(/ \d+ \d+ events?$/u, ''));
  test('are rows from the day a week begins with, and quiet ones share a row', async () => {
    await show({ ...props, events: props.events.slice(0, 2), to: '2026-12-31', weekStart: 1 });
    expect(rows()).toEqual([
      'Dec 14 – 20 1 1 event',
      'Dec 21 – 27 1 1 event',
      'Dec 28, 2026 – Jan 3, 2027 Nothing happened',
    ]);
    // Without `weekStart` as in the country: Sunday in the United States
    await show({ ...props, events: props.events.slice(0, 2) });
    expect(rows()).toEqual(['Dec 20 – 26 2 2 events']);
    await show({ ...props, weekStart: 1 });
    expect(names()).toEqual([
      'Dec 14 – 20, 2026',
      'Dec 21 – 27, 2026',
      'Dec 28, 2026 – Jan 10, 2027 Nothing happened',
      'Jan 11 – 17, 2027',
    ]);
  });
  test('name the day of each event, and of where a period begins and ends', async () => {
    const periods = [{ id: 'f', label: 'Freeze', start: '2026-12-23', end: '2026-12-29' }];
    await show({ ...props, events: props.events.slice(0, 2), periods });
    expect(rows()).toEqual([
      'Dec 20 – 26 Freeze from Dec 23 2 2 events',
      'Dec 27, 2026 – Jan 2, 2027 Freeze until Dec 29',
    ]);
    one('button').click();
    await flush();
    expect(all('.najimu-clock').map((el) => el.textContent.trim())).toEqual([
      'Dec 20',
      'Dec 21, 9:30 AM',
    ]);
  });
  test.each([0, 1, 2, 3, 4, 5, 6] as const)('begin on the weekday %d', (weekStart) => {
    ['1969-12-28', '1970-01-01', '2026-12-26'].forEach((at) => {
      const [row] = eventRows([{ at }], [], { unit: 'week', weekStart });
      const start = startOf(row?.start ?? 0, slotsOf('week', weekStart));
      expect(start.getUTCDay()).toBe(weekStart);
      const days = (Date.parse(at) - start.getTime()) / 86_400_000;
      expect(days).toBeGreaterThanOrEqual(0);
      expect(days).toBeLessThan(7);
    });
  });
});

describe('the newest first', () => {
  test('turns the rows around, and the events in them, with the day at the first row it has', async () => {
    const next = event('2026-12-23T08:00');
    await show({
      newestFirst: true,
      events: [NINE, event('2026-12-22T09:50'), EVENING, next],
    });
    expect(rows()).toEqual([
      'Wed, Dec 23 8:00 AM 1 1 event',
      'Dec 22, 6:00 PM – Dec 23, 8:00 AM Nothing happened',
      'Tue, Dec 22 5:00 PM 1 1 event',
      '10:00 AM – 5:00 PM Nothing happened',
      '9:00 AM 2 2 events',
    ]);
    all('button').at(-1)?.click();
    await flush();
    expect(all('.najimu-title').map((el) => el.textContent.trim())).toEqual([
      'At 2026-12-22T09:50',
      'At 2026-12-22T09:10',
    ]);
  });
  test('turns the bands around: one begins at its lower end', async () => {
    const outage = {
      id: 'o',
      label: 'Outage',
      start: '2026-12-22T09:15',
      end: '2026-12-22T10:15',
    };
    await show({ newestFirst: true, events: [], periods: [outage] });
    expect(rows()).toEqual([
      'Tue, Dec 22 10:00 AM Outage until 10:15 AM',
      '9:00 AM Outage from 9:15 AM',
    ]);
    const [end, start] = all('.najimu-band');
    expect(end?.className).toBe('najimu-band is-danger is-top is-through');
    expect(end?.style.insetBlockStart).toBe('calc(var(--row) * 0.750)');
    expect(start?.className).toBe('najimu-band is-danger is-bottom');
    expect(start?.style.height).toBe('calc(var(--row) * 0.750)');
  });
  test('a period without a length at the start of a row stays in the row', async () => {
    const at = '2026-12-22T09:00';
    const periods = [{ id: 'o', label: 'Restart', start: at, end: at }];
    await show({ newestFirst: true, events: [], periods });
    expect(one('.najimu-band').style.insetBlockStart).toBe('calc(var(--row) * 0.875)');
    expect(one('.najimu-band').className).toContain('is-bottom');
  });
});

describe('the note of a row', () => {
  test('is at its end, before the number of events, also in a quiet stretch', async () => {
    const spans: EventSpan[] = [];
    await show({
      unit: 'day',
      events: [event('2026-12-22'), event('2026-12-25')],
      note: (span) => {
        spans.push(span);
        return span.events.length > 0 ? 'Release' : 'Red 9.4 h';
      },
    });
    expect(rows()).toEqual([
      'Tue, Dec 22 Release 1 1 event',
      'Dec 23 – 24 Nothing happened Red 9.4 h',
      'Fri, Dec 25 Release 1 1 event',
    ]);
    expect(spans.slice(0, 2)).toEqual([
      { start: '2026-12-22T00:00', end: '2026-12-23T00:00', events: [event('2026-12-22')] },
      { start: '2026-12-23T00:00', end: '2026-12-25T00:00', events: [] },
    ]);
  });
  test.each([undefined, null, false, ''])('%p draws nothing', async (nothing) => {
    await show({ events: [NINE], note: () => nothing });
    expect(all('.najimu-note')).toHaveLength(0);
  });
});
