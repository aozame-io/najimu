/** What the apps work out: prices, readings of the machines, and the sound. The clicks are in e2e/samples.spec.ts. */
import { describe, expect, test } from 'bun:test';

import { secondsOf, soundOf } from '../preact/radio/tunes';
import { countOf, priceOf, totalOf, withLine } from '../react/cafe/order';
import { historyAt, machinesAt, timeAt } from '../react/monitor/machines';

describe('an order at the café', () => {
  const latte = { item: 'milk', size: 'm', oat: false, count: 1 } as const;

  test('should charge for the size, the oat milk and each cup', () => {
    expect(priceOf(latte)).toBe(560);
    expect(priceOf({ ...latte, size: 's' })).toBe(500);
    expect(priceOf({ ...latte, size: 'l', oat: true, count: 2 })).toBe(1400);
  });

  test('should charge food the same whatever was chosen for a drink before', () => {
    expect(priceOf({ item: 'cake', size: 'l', oat: true, count: 1 })).toBe(560);
  });

  test('should count the same thing on one line, and another size on its own', () => {
    const twice = withLine(withLine([], latte), { ...latte, count: 2 });
    expect(twice).toHaveLength(1);
    const all = withLine(twice, { ...latte, size: 'l' });
    expect(all.map(({ count }) => count)).toEqual([3, 1]);
    expect(countOf(all)).toBe(4);
    expect(totalOf(all)).toBe(560 * 3 + 640);
  });

  test('should be nothing at first', () => {
    expect([countOf([]), totalOf([])]).toEqual([0, 0]);
  });
});

describe('the machines', () => {
  test('should say the same for the same step', () => {
    expect(machinesAt(7)).toEqual(machinesAt(7));
    expect(machinesAt(7)).not.toEqual(machinesAt(8));
  });

  test('should keep a stopped machine still', () => {
    const belts = [0, 5, 50].map((step) => machinesAt(step).find(({ id }) => id === 'belt'));
    expect(new Set(belts.map((belt) => JSON.stringify(belt))).size).toBe(1);
    expect(belts[0]).toMatchObject({ state: 'stopped', load: 0, output: 0 });
  });

  test('should raise an alarm within the first readings, but not at once', () => {
    const hasAlarm = (step: number): boolean =>
      machinesAt(step).some(({ state }) => state === 'warm');
    expect(hasAlarm(0)).toBe(false);
    expect(Array.from({ length: 12 }, (_, step) => step).some(hasAlarm)).toBe(true);
  });

  test('should end the chart with the reading that is on the screen', () => {
    const history = historyAt(3);
    expect(history).toHaveLength(24);
    expect(history.at(-1)).toEqual({
      time: '14:15',
      kiln: machinesAt(3).find(({ id }) => id === 'kiln')?.temperature ?? 0,
      press: machinesAt(3).find(({ id }) => id === 'press')?.temperature ?? 0,
    });
  });

  test('should go past midnight, and back before it', () => {
    expect([timeAt(0), timeAt(119), timeAt(120), timeAt(-169)]).toEqual([
      '14:00',
      '23:55',
      '00:00',
      '23:55',
    ]);
  });
});

test('a tune should be a WAV file of the length that the list shows', async () => {
  const tune = { notes: [0, -1, 6], colors: ['#000', '#111', '#222'] } as const;
  const url = soundOf(tune);
  const response = await fetch(url);
  const bytes = new DataView(await response.arrayBuffer());
  URL.revokeObjectURL(url);
  const text = (at: number): string =>
    String.fromCodePoint(...[0, 1, 2, 3].map((i) => bytes.getUint8(at + i)));
  expect([text(0), text(8), text(36)]).toEqual(['RIFF', 'WAVE', 'data']);
  const rate = bytes.getUint32(24, true);
  expect(bytes.getUint32(40, true) / 2 / rate).toBeCloseTo(secondsOf(tune));
  // The note in the middle is silence
  const middle = 44 + Math.floor(rate * secondsOf(tune) * 0.5) * 2;
  expect([bytes.getInt16(middle, true), bytes.getInt16(middle + 2, true)]).toEqual([0, 0]);
});
