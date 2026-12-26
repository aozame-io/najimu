/** The formats that are made once, and when one must be made again. */
import { afterEach, expect, test } from 'bun:test';

import { dateFormat, numberFormat, relativeFormat } from '../src/intl';

const zone = process.env.TZ;
afterEach(() => {
  if (zone === undefined) delete process.env.TZ;
  else process.env.TZ = zone;
});

test('the same locale and options give the same format, others give their own', () => {
  expect(dateFormat('en', { month: 'long' })).toBe(dateFormat('en', { month: 'long' }));
  expect(numberFormat('en', {})).toBe(numberFormat('en', {}));
  expect(relativeFormat('en')).toBe(relativeFormat('en'));
  const day = new Date(2026, 11, 22);
  expect(
    [
      dateFormat('en', { month: 'long' }),
      dateFormat('de', { month: 'long' }),
      dateFormat('en', { month: 'short' }),
    ].map((format) => format.format(day)),
  ).toEqual(['December', 'Dezember', 'Dec']);
  expect(numberFormat('de', { minimumFractionDigits: 1 }).format(1420)).toBe('1.420,0');
  expect(relativeFormat('en').format(1, 'day')).toBe('tomorrow');
});

test('the time is that of where the user is now, not of where the page was opened', () => {
  const noon = new Date('2026-12-22T12:00:00Z');
  const said = (): string => dateFormat('en-GB', { timeStyle: 'short' }).format(noon);
  process.env.TZ = 'Asia/Tokyo';
  expect(said()).toBe('21:00');
  process.env.TZ = 'Europe/Berlin';
  expect(said()).toBe('13:00');
});

test('a server that is asked for ever other locales does not keep them all', () => {
  const first = numberFormat('en-x-first', {});
  expect(numberFormat('en-x-first', {})).toBe(first);
  Array.from({ length: 200 }, (_, i) => numberFormat(`en-x-n${String(i)}`, {}));
  expect(numberFormat('en-x-first', {})).not.toBe(first);
});
