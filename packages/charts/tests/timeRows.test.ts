/** The rows and the axis of a time series chart, before anything is drawn. */
import { describe, expect, test } from 'bun:test';

import { firstFrom, keptRows, nearestRow, stepOfRows } from '../src/time/timeRows';
import { periodScaleOf, timeText } from '../src/time/times';

const utc = (text: string): number => Date.parse(`2026-12-22T${text}Z`);

describe('the period', () => {
  test('starts and ends where it is said, with lines at the round times between', () => {
    const { min, max, ticks } = periodScaleOf(utc('09:07:30'), utc('10:02:00'));
    expect([min, max]).toEqual([utc('09:07:30'), utc('10:02:00')]);
    expect(ticks.map(timeText)).toEqual([
      '2026-12-22T09:15:00',
      '2026-12-22T09:30:00',
      '2026-12-22T09:45:00',
      '2026-12-22T10:00:00',
    ]);
  });
  test('of a minute has lines at seconds, and of no length is still one', () => {
    expect(periodScaleOf(utc('09:00:00'), utc('09:01:00')).ticks).toHaveLength(5);
    expect(periodScaleOf(5, 5).max).toBe(6);
  });
  test('writes a time as the charts take it', () => {
    expect(timeText(utc('09:07:30'))).toBe('2026-12-22T09:07:30');
    expect(timeText(utc('09:07:30') + 250.4)).toBe('2026-12-22T09:07:30.250');
  });
});

describe('rows by their time', () => {
  const rows = [0, 10, 20, 50].map((time) => ({ time }));
  test('are found from a time', () => {
    expect([-5, 0, 11, 50, 51].map((time) => firstFrom(rows, time))).toEqual([0, 0, 2, 3, 4]);
    expect([-5, 4, 6, 34, 36, 99].map((time) => nearestRow(rows, time))).toEqual([
      0, 0, 1, 2, 3, 3,
    ]);
    expect(nearestRow([], 3)).toBe(-1);
    expect(stepOfRows(rows)).toBe(10);
  });
  test('few are all drawn; of many, no peak and no gap is lost', () => {
    expect(keptRows(rows, () => 1)).toEqual([0, 1, 2, 3]);
    const many = Array.from({ length: 50_000 }, (_, time) => ({ time }));
    const kept = keptRows(many, (at) => (at === 33_333 ? 999 : at === 20_001 ? null : at % 7));
    expect(kept.length).toBeLessThan(2600);
    expect(kept).toContain(33_333);
    expect(kept).toContain(20_001);
    expect([kept[0], kept.at(-1)]).toEqual([0, 49_999]);
    expect(kept).toEqual(kept.toSorted((a, b) => a - b));
  });
});
