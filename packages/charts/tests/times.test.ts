/** The axis of days and times of a scatter chart: where its lines are, and what is written at them. */
import { afterEach, describe, expect, test } from 'bun:test';
import { join } from 'node:path';

import { constantFrom, integer, tuple } from 'fast-check';

import { setupDom } from '../../../tests/support/dom';
import { oracle } from '../../../tests/support/oracle';
import { all, clear, draw, one } from '../../../tests/support/stage';
import { timeAxisWriterOf, timeOf, timeScaleOf } from '../src/time/times';

setupDom();
const { ScatterChart } = await import('../src/index');

afterEach(clear);

const texts = (selector: string): string[] => all(selector).map((el) => el.textContent);
const written = (from: string, to = from): string[] => {
  const scale = timeScaleOf([timeOf(from), timeOf(to)]);
  return scale.ticks.map(timeAxisWriterOf('ja', scale));
};

describe('a time', () => {
  test('is read as a clock on the wall shows it', () => {
    expect(timeOf('2026-12-22')).toBe(Date.UTC(2026, 11, 22));
    expect(timeOf('2026-12-22T09:30')).toBe(Date.UTC(2026, 11, 22, 9, 30));
    expect(timeOf('2026-12-22T09:30:15.5')).toBe(Date.UTC(2026, 11, 22, 9, 30, 15, 500));
  });

  test.each(['2026-12-22T09:30Z', '2026-12-22T09:30+09:00', '2026-13-01', 'Dec 22', 7])(
    '%p is a mistake, and says so instead of leaving its point out',
    (value) => {
      expect(() => timeOf(value)).toThrow(`without a time zone: ${JSON.stringify(value)}`);
    },
  );

  test('that is not there is a gap', () => {
    expect([undefined, null, ''].map(timeOf)).toEqual([null, null, null]);
  });

  test('of a zone becomes one of the wall as the docs say', async () => {
    const at = '2026-12-21T15:00:00Z';
    const code =
      "new Date(at).toLocaleString('sv-SE', { timeZone: 'Asia/Tokyo' }).replace(' ', 'T')";
    expect(await Bun.file(join(import.meta.dir, '../../../docs/charts.md')).text()).toContain(code);
    expect(new Date(at).toLocaleString('sv-SE', { timeZone: 'Asia/Tokyo' }).replace(' ', 'T')).toBe(
      '2026-12-22T00:00:00',
    );
  });
});

describe('the lines are at round times', () => {
  test.each([
    ['2026-12-26T09:12', '2026-12-26T09:14', '9:12 9:13 9:14'],
    ['2026-12-26T09:12', '2026-12-26T17:40', '9:00 12:00 15:00 18:00'],
    ['2026-12-24T13:12', '2026-12-26T17:40', '12:00 12月25日 12:00 12月26日 12:00 12月27日'],
    ['2026-12-24', '2026-12-26', '12月24日 12月25日 12月26日'],
    ['2026-12-01', '2026-12-26', '11月30日 12月7日 12月14日 12月21日 12月28日'],
    ['2026-01-05', '2026-12-26', '2026年1月 2026年4月 2026年7月 2026年10月 2027年1月'],
    ['2023-01-05', '2026-12-26', '2023年 2024年 2025年 2026年 2027年'],
    ['1950-01-05', '2026-12-26', '1950年 1970年 1990年 2010年 2030年'],
  ])('%s to %s', (from, to, lines) => {
    expect(written(from, to).join(' ')).toBe(lines);
  });

  test('one time alone has its day around it, and none at all has no line', () => {
    expect(written('2026-12-24')).toEqual(['12月24日', '12月25日']);
    expect(written('2026-12-24T10:30')).toEqual(['12月24日', '3:00', '6:00', '9:00', '12:00']);
    expect(timeScaleOf([null])).toEqual({ min: 0, max: 1, ticks: [] });
  });

  test('`min` and `max` move the ends', () => {
    const day = timeOf('2026-12-24');
    const { min, max } = timeScaleOf([day], { min: '2026-12-21', max: '2026-12-27' });
    expect([min, max]).toEqual([Date.UTC(2026, 11, 21), Date.UTC(2026, 11, 27)]);
  });
});

oracle({
  law: 'For every two times, the axis holds both and has between 2 and 7 lines, from its start to its end',
  authority: 'docs/charts.md "Days and times": the axis starts and ends on a line',
  inputs: tuple(
    integer({ min: Date.UTC(1900, 0, 1), max: Date.UTC(2100, 0, 1) }),
    integer({ min: 1, max: 1000 }),
    constantFrom(1000, 60_000, 3_600_000, 86_400_000, 30 * 86_400_000),
  ),
  edges: [
    [0, 1, 1000],
    [Date.UTC(2026, 11, 31, 23, 59), 2, 60_000],
    [Date.UTC(2028, 1, 29), 1, 86_400_000],
  ] satisfies [number, number, number][],
  check: async ([from, count, unit]: [number, number, number]) => {
    const to = from + count * unit;
    const { min, max, ticks } = timeScaleOf([to, from]);
    expect(min).toBeLessThanOrEqual(from);
    expect(max).toBeGreaterThanOrEqual(to);
    expect([ticks[0], ticks.at(-1)]).toEqual([min, max]);
    expect(ticks.length).toBeGreaterThanOrEqual(2);
    expect(ticks.length).toBeLessThanOrEqual(7);
    expect(ticks).toEqual([...new Set(ticks)].toSorted((a, b) => a - b));
  },
});

describe('a scatter chart with days or times from left to right', () => {
  const base = {
    label: 'Merged',
    data: [
      { id: 'a', name: '#1', at: '2026-12-24T12:00', hours: 1 },
      { id: 'b', name: '#2', at: '2026-12-26', hours: 3 },
      { id: 'c', name: '#3', at: null, hours: 2 },
    ],
    name: 'name',
    x: { key: 'at', label: 'Merged', time: true },
    y: { key: 'hours', label: 'Hours', min: 0 },
    selected: 'a',
    locale: 'ja',
  } as const;

  test('its points stand at their time, and say it in full', () => {
    draw(ScatterChart, base);
    // 24 December at noon to the 26th, on an axis from noon to midnight in steps of 6 hours
    expect(all('circle').map((el) => el.getAttribute('cx'))).toEqual(['0%', '100%']);
    expect(texts('.najimu-number')[0]).toBe('12:00');
    expect(texts('.najimu-number').at(-1)).toBe('12月26日');
    expect(one('.najimu-tip').textContent).toContain('Merged: 2026年12月24日 12:00');
    // What has no place is in the table all the same
    expect(texts('tbody tr')).toEqual(['#12026年12月24日 12:001', '#22026年12月26日 0:003', '#32']);
  });

  test('days alone have no time, and `format` writes them another way', () => {
    const data = [{ name: '#1', at: '2026-12-24', hours: 1 }];
    draw(ScatterChart, { ...base, data });
    expect(texts('tbody tr')).toEqual(['#12026年12月24日1']);
    const x = { ...base.x, format: { month: 'numeric', day: 'numeric' } } as const;
    draw(ScatterChart, { ...base, data, x });
    expect(texts('tbody tr')).toEqual(['#112/241']);
  });
});
