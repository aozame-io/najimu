/** Beside which rows the periods of an event timeline stand, and which of them share a lane. */
import { afterEach, describe, expect, test } from 'bun:test';

import { flush, setupDom } from '../../../tests/support/dom';
import { all, clear, draw } from '../../../tests/support/stage';
import type { EventPeriod, EventTimelineProps } from '../src/index';

setupDom();
const ui = await import('../src/index');
const { eventRows } = await import('../src/timeline/eventRows');

afterEach(clear);

type Lasting = Pick<EventPeriod, 'start' | 'end' | 'tone'>;
/** On Dec 25, or on another day where the time says one: `26T09:08`. */
const on = (time: string): string => `2026-12-${time.includes('T') ? time : `25T${time}`}`;
const period = (start: string, end?: string, tone?: EventPeriod['tone']): Lasting => ({
  start: on(start),
  ...(end === undefined ? {} : { end: on(end) }),
  ...(tone === undefined ? {} : { tone }),
});
type Options = Partial<Parameters<typeof eventRows>[2]>;
/** The lane of each period, in the order they are given. */
const lanesOf = (periods: readonly Lasting[], options: Options = {}): (number | undefined)[] => {
  const rows = eventRows([], periods, { unit: 'day', ...options });
  const bands = rows.flatMap((row) => row.bands);
  return periods.map((one) => {
    const own = new Set(bands.filter((band) => band.period === one).map(({ lane }) => lane));
    // The same one in all of its rows
    expect(own.size).toBe(1);
    return [...own][0];
  });
};

/** What a report of Sodatsu had: three on a day, one of them until the next morning. */
const REPORTED = [period('00:00', '00:20'), period('03:51', '04:02'), period('13:00', '26T09:08')];

describe('periods one after the other', () => {
  test.each([false, true])('share a lane on the same day, newestFirst: %p', (newestFirst) => {
    expect(lanesOf(REPORTED, { newestFirst })).toEqual([0, 0, 0]);
  });
  test.each(['hour', 'day', 'week'] as const)('share a lane in rows of an %s', (unit) => {
    expect(lanesOf(REPORTED, { unit })).toEqual([0, 0, 0]);
  });
  test('share a lane also where one begins the moment another ends', () => {
    expect(lanesOf([period('01:00', '02:00'), period('02:00', '03:00')])).toEqual([0, 0]);
  });
  test('share a lane in whatever order they are given', () => {
    expect(lanesOf(REPORTED.toReversed())).toEqual([0, 0, 0]);
  });
  test('share a lane however many short ones are close to each other', () => {
    const many = Array.from({ length: 12 }, (_, i) => {
      const minute = String(i * 5).padStart(2, '0');
      return period(`07:${minute}`, `07:${minute.slice(0, 1)}${String(Number(minute[1]) + 2)}`);
    });
    expect(new Set(lanesOf(many))).toEqual(new Set([0]));
  });
});

describe('periods at the same time', () => {
  test('have a lane each, and a free one is used again', () => {
    const periods = [
      period('01:00', '09:00'),
      period('08:00', '12:00'),
      period('09:00', '10:00'),
      period('11:00', '13:00'),
    ];
    expect(lanesOf(periods)).toEqual([0, 1, 0, 0]);
  });
  test('without an end keep their lane to the last row', () => {
    const periods = [period('01:00'), period('02:00', '03:00'), period('26T04:00', '26T05:00')];
    expect(lanesOf(periods, { to: '2026-12-27' })).toEqual([0, 1, 1]);
  });
  test('that begin together have a lane each, and so has a moment within another', () => {
    expect(lanesOf([period('01:00', '02:00'), period('01:00', '02:00')])).toEqual([0, 1]);
    expect(lanesOf([period('01:00', '03:00'), period('02:00', '02:00')])).toEqual([0, 1]);
  });
});

describe('short periods of another tone', () => {
  test('do not cover each other: they have a lane each where their bands would touch', () => {
    const near = [period('07:00', '07:05'), period('07:10', '07:15', 'warning')];
    expect(lanesOf(near)).toEqual([0, 1]);
    expect(lanesOf(near, { newestFirst: true })).toEqual([0, 1]);
    // In a row of an hour there is room between them
    expect(lanesOf([period('07:00', '07:05'), period('07:30', '07:35', 'warning')])).toEqual([
      0, 1,
    ]);
    expect(
      lanesOf([period('07:00', '07:05'), period('07:30', '07:35', 'warning')], { unit: 'hour' }),
    ).toEqual([0, 0]);
  });
  test('share a lane with room between them', () => {
    expect(lanesOf([period('01:00', '01:05'), period('12:00', '12:05', 'warning')])).toEqual([
      0, 0,
    ]);
  });
  test('have as many lanes as tones, not as periods', () => {
    const tones = [undefined, 'warning', undefined, 'warning', undefined, 'warning'] as const;
    const many = tones.map((tone, i) => period(`07:0${String(i)}`, `07:0${String(i)}`, tone));
    expect(new Set(lanesOf(many)).size).toBe(2);
  });
  test('no `tone` is the same as `danger`', () => {
    expect(lanesOf([period('07:00', '07:05'), period('07:06', '07:09', 'danger')])).toEqual([0, 0]);
  });
  test('are kept apart at the edges of a row, where a band is moved into it', () => {
    const late = [period('21:30', '21:40'), period('23:50', '23:55', 'warning')];
    expect(lanesOf(late)).toEqual([0, 1]);
    const early = [period('00:01', '00:05'), period('02:00', '02:05', 'warning')];
    expect(lanesOf(early, { newestFirst: true })).toEqual([0, 1]);
  });
});

describe('the bands', () => {
  const show = async (periods: Lasting[], props: Partial<EventTimelineProps> = {}) => {
    const full: EventTimelineProps = {
      label: 'Events',
      unit: 'day',
      events: [],
      periods: periods.map((one, i) => ({ id: String(i), label: 'Red', ...one })),
      ...props,
    };
    draw(ui.EventTimeline, full);
    await flush();
    return all('ol > li').map((row) =>
      [...row.querySelectorAll<HTMLElement>('.najimu-band')].map((band) => ({
        top: band.style.insetBlockStart,
        height: band.style.height,
        isThrough: band.className.includes('is-through'),
      })),
    );
  };
  const AT_EDGE = 'calc(var(--row) * 0.875)';

  test('of one lane are one below the other, at their times', async () => {
    const [first, second] = await show(REPORTED);
    expect(all('ol > li:first-child .najimu-lane')).toHaveLength(1);
    expect(first).toEqual([
      { top: '0', height: 'calc(var(--row) * 0.014)', isThrough: false },
      { top: 'calc(var(--row) * 0.160)', height: 'calc(var(--row) * 0.008)', isThrough: false },
      { top: 'calc(var(--row) * 0.542)', height: '', isThrough: true },
    ]);
    expect(second).toEqual([{ top: '0', height: 'calc(var(--row) * 0.381)', isThrough: false }]);
  });
  test('stay in the row at its lower edge, and do not grow with it', async () => {
    const [, row] = await show(REPORTED, { newestFirst: true });
    // Midnight is at the lower edge here
    expect(row?.[0]).toEqual({
      top: AT_EDGE,
      height: 'calc(var(--row) * 0.014)',
      isThrough: false,
    });
    // Drawn towards the later hours, as with the oldest on top: it does not touch the one before
    expect(row?.[1]?.top).toBe('calc(var(--row) * 0.715)');
    expect(await show([period('23:55', '23:59')])).toEqual([
      [{ top: AT_EDGE, height: 'calc(var(--row) * 0.003)', isThrough: false }],
    ]);
  });
  test('reach the next row where the period goes on, also when only its last minutes are in this one', async () => {
    const [first] = await show([period('23:55', '26T09:00')]);
    expect(first).toEqual([{ top: AT_EDGE, height: '', isThrough: true }]);
  });
  test('of whole days fill their rows', async () => {
    const days = [{ start: '2026-12-24', end: '2026-12-25' }];
    const full = [{ top: '0', height: '', isThrough: true }];
    expect(await show(days)).toEqual([full, full]);
    expect(await show(days, { newestFirst: true })).toEqual([full, full]);
  });
});
