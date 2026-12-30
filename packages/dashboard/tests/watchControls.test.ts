/** The controls of a page that watches a service: its span of time, its refresh and its query. */
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  jest,
  setSystemTime,
  test,
} from 'bun:test';

import { act } from 'preact/test-utils';

import { setupDom } from '../../../tests/support/dom';
import { all, clear, draw, named, one } from '../../../tests/support/stage';
import type { TimeRange } from '../src/index';
import { askedAt, filledIn, parseQuery, quoted } from '../src/watch/queryText';
import {
  besideRange,
  durationMs,
  durationText,
  rangeText,
  timeRangeOf,
  wallTime,
  widerRange,
} from '../src/watch/timeRanges';

setupDom();
// The browser of these tests has no popovers
beforeAll(() => {
  Object.assign(HTMLElement.prototype, { showPopover: () => {}, hidePopover: () => {} });
});
const { QueryField, RefreshButton, TimeRangePicker } = await import('../src/index');

afterEach(clear);

describe('durations', () => {
  test('of ISO 8601, in milliseconds and in words', () => {
    expect(durationMs('PT15M')).toBe(900_000);
    expect(durationMs('P1DT12H')).toBe(129_600_000);
    expect(durationMs('P2W')).toBe(1_209_600_000);
    expect(durationText('PT15M', 'en')).toBe('15 minutes');
    expect(durationText('P1DT12H', 'ja')).toBe('1 日 12 時間');
  });
  test('what is none, or of no fixed length, is an error that says what to write', () => {
    ['', 'P', 'PT', '15m', 'P1M', 'P1Y', '-PT1H'].forEach((text) =>
      expect(() => durationMs(text)).toThrow('such as "PT15M" or "P7D"'),
    );
  });
});

describe('spans of time', () => {
  const now = new Date('2026-12-22T01:30:15Z');
  test('the last while ends now, as the clock of a time zone shows it', () => {
    expect(timeRangeOf({ last: 'PT1H' }, { now, timeZone: 'Asia/Tokyo' })).toEqual({
      from: '2026-12-22T09:30:15',
      to: '2026-12-22T10:30:15',
    });
    expect(wallTime(new Date('2026-12-31T15:00:00Z'), 'Asia/Tokyo')).toBe('2027-01-01T00:00:00');
  });
  test('a day in which the clock is changed is an hour shorter on the wall', () => {
    const noon = new Date('2026-03-29T10:00:00Z');
    expect(timeRangeOf({ last: 'P1D' }, { now: noon, timeZone: 'Europe/Berlin' })).toEqual({
      from: '2026-03-28T11:00:00',
      to: '2026-03-29T12:00:00',
    });
  });
  const hour = { from: '2026-12-22T09:00', to: '2026-12-22T10:00' };
  test('a fixed one stays as it is, and has one before and after', () => {
    expect(timeRangeOf(hour, { now })).toEqual(hour);
    expect(besideRange(hour, -1)).toEqual({
      from: '2026-12-22T08:00:00',
      to: '2026-12-22T09:00:00',
    });
    expect(besideRange(hour, 1)).toEqual({
      from: '2026-12-22T10:00:00',
      to: '2026-12-22T11:00:00',
    });
  });
  test('twice as long keeps its middle, and does not go into the future', () => {
    expect(widerRange(hour, '2026-12-23T00:00')).toEqual({
      from: '2026-12-22T08:30:00',
      to: '2026-12-22T10:30:00',
    });
    expect(widerRange(hour, '2026-12-22T10:00')).toEqual({
      from: '2026-12-22T08:00:00',
      to: '2026-12-22T10:00:00',
    });
  });
  test('is written short, with the year when it is another', () => {
    expect(rangeText(hour, 'en-GB', 2026)).toBe('22 Dec, 09:00–10:00');
    expect(rangeText(hour, 'en-GB', 2027)).toContain('2026');
  });
});

describe('the picker of a span', () => {
  const press = (name: string): void => {
    void act(() => {
      (
        all('button').find((el) => (el.getAttribute('aria-label') ?? el.textContent) === name) ??
        one('none')
      ).click();
    });
  };
  test('goes back from the last hour to the one before it', () => {
    const seen: TimeRange[] = [];
    draw(TimeRangePicker, { onChange: (range) => seen.push(range), timeZone: 'UTC', locale: 'en' });
    expect(one('[command]').textContent).toBe('Last 1 hour');
    expect(named('Later').hasAttribute('disabled')).toBe(true);
    press('Earlier');
    const [range] = seen;
    expect(range?.from).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/u);
    expect(named('Later').hasAttribute('disabled')).toBe(false);
    expect(one('[command]').textContent).toContain('–');
  });
  test('the app may keep it', () => {
    draw(TimeRangePicker, { value: { last: 'P7D' }, locale: 'en' });
    press('Earlier');
    expect(one('[command]').textContent).toBe('Last 7 days');
  });
});

describe('the refresh', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    setSystemTime(new Date('2026-12-22T09:00:00Z'));
  });
  afterEach(() => {
    jest.useRealTimers();
    setSystemTime();
  });
  const show: typeof draw = (component, props) => {
    void act(() => draw(component, props));
  };
  const wait = (seconds: number): void => {
    void act(() => {
      jest.advanceTimersByTime(seconds * 1000);
    });
  };
  test('goes on by itself, but not while the last one is on its way', () => {
    let count = 0;
    const props = { onRefresh: () => (count += 1), value: 'PT10S' };
    show(RefreshButton, props);
    wait(9);
    expect(count).toBe(0);
    wait(1);
    expect(count).toBe(1);
    show(RefreshButton, { ...props, loading: true });
    wait(60);
    expect(count).toBe(1);
    show(RefreshButton, props);
    wait(5);
    expect(count).toBe(1);
    wait(5);
    expect(count).toBe(2);
  });
  test('asks for nothing more once it is gone', () => {
    let count = 0;
    show(RefreshButton, { onRefresh: () => (count += 1), value: 'PT10S' });
    void act(clear);
    wait(20);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(count).toBe(0);
  });
  test('does nothing by itself until that is chosen', () => {
    let count = 0;
    const seen: (string | null)[] = [];
    show(RefreshButton, { onRefresh: () => (count += 1), onChange: (value) => seen.push(value) });
    wait(3600);
    expect(count).toBe(0);
    const select = one('select') as HTMLSelectElement;
    void act(() => {
      select.value = 'PT30S';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(seen).toEqual(['PT30S']);
    wait(30);
    expect(count).toBe(1);
  });
  test('an interval that is not in the list is there too', () => {
    show(RefreshButton, { onRefresh: () => {}, value: 'PT45S', locale: 'en' });
    expect((one('select') as HTMLSelectElement).value).toBe('PT45S');
  });
});

describe('the text of a query', () => {
  test('is taken apart into terms', () => {
    expect(parseQuery('service:web -status:200 duration:>=500 "timed out" slow')).toEqual([
      { key: 'service', operator: '=', value: 'web', not: false },
      { key: 'status', operator: '=', value: '200', not: true },
      { key: 'duration', operator: '>=', value: '500', not: false },
      { operator: '=', value: 'timed out', not: false },
      { operator: '=', value: 'slow', not: false },
    ]);
  });
  test('quotes hold spaces, colons and quotes, also while they are typed', () => {
    expect(
      parseQuery(String.raw`path:"/a b" "say \"hi\"" "GET: /"`).map(({ value }) => value),
    ).toEqual(['/a b', 'say "hi"', 'GET: /']);
    expect(parseQuery('name:"not clo').map(({ value }) => value)).toEqual(['not clo']);
    expect(parseQuery('  service: ')).toEqual([]);
    expect(quoted('a "b" c')).toBe(String.raw`"a \"b\" c"`);
  });
  test('a very long one is no problem', () => {
    const start = performance.now();
    parseQuery('"'.repeat(20_001));
    parseQuery(`${'a'.repeat(50_000)}:`);
    parseQuery('\\'.repeat(20_000));
    expect(performance.now() - start).toBeLessThan(500);
  });
  test('many quotes with none at the end do not take long', () => {
    const start = performance.now();
    [`"${String.raw`\"`.repeat(50_000)}\\`, `"${String.raw`\"!`.repeat(50_000)}\\`].forEach(
      (text) => expect(parseQuery(text)).toHaveLength(1),
    );
    expect(performance.now() - start).toBeLessThan(1000);
    expect(parseQuery('"a\\')[0]?.value).toBe('a\\');
    expect(parseQuery('"a\\\nb"')[0]?.value).toBe('a\nb');
  });

  test('knows what is typed at the caret', () => {
    const text = 'service:we status:>5 -ho';
    expect(askedAt(text, 3)).toMatchObject({ key: undefined, typed: 'service', from: 0, to: 8 });
    expect(askedAt(text, 10)).toMatchObject({ key: 'service', typed: 'we', from: 8, to: 10 });
    expect(askedAt(text, 20)).toBeUndefined();
    expect(askedAt(text, 24)).toMatchObject({ key: undefined, typed: 'ho', from: 22 });
    expect(askedAt('a  b', 2)).toMatchObject({ typed: '', from: 2, to: 2 });
  });
  test('puts what is chosen in its place', () => {
    const text = 'service:we slow';
    const asked = askedAt(text, 10);
    if (asked === undefined) throw new Error('nothing asked');
    expect(filledIn(text, asked, 'web shop')).toEqual({
      text: 'service:"web shop" slow',
      caret: 19,
    });
    expect(filledIn('se', { key: undefined, typed: 'se', from: 0, to: 2 }, 'service')).toEqual({
      text: 'service:',
      caret: 8,
    });
  });
});

describe('the field of a query', () => {
  const keys = [
    { key: 'service', label: 'Name of the service', values: ['web', 'web shop', 'mail'] },
    { key: 'status' },
  ];
  const field = (): HTMLInputElement => one('input') as HTMLInputElement;
  const type = (text: string): void => {
    void act(() => {
      field().value = text;
      field().setSelectionRange(text.length, text.length);
      field().dispatchEvent(new Event('input', { bubbles: true }));
    });
  };
  const press = (key: string): void => {
    void act(() => {
      field().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    });
  };
  const options = (): string[] => all('[role="option"]').map((el) => el.textContent);

  test('suggests the keys, then the values, and takes them with the keyboard', () => {
    const sent: string[] = [];
    draw(QueryField, { 'aria-label': 'Logs', keys, onSubmit: (text) => sent.push(text) });
    type('s');
    expect(options()).toEqual(['serviceName of the service', 'status']);
    press('ArrowDown');
    expect(field().getAttribute('aria-activedescendant')).not.toBeNull();
    press('Enter');
    expect(field().value).toBe('service:');
    expect(options()).toEqual(['web', 'web shop', 'mail']);
    press('ArrowUp');
    press('Enter');
    expect(field().value).toBe('service:mail ');
    expect(sent).toEqual([]);
    press('Enter');
    expect(sent).toEqual(['service:mail ']);
  });
  test('Enter without a choice sends what is typed, and Escape puts the list away', () => {
    const sent: string[] = [];
    draw(QueryField, { 'aria-label': 'Logs', keys, onSubmit: (text) => sent.push(text) });
    type('se');
    press('Escape');
    expect(field().getAttribute('aria-expanded')).toBe('false');
    press('Enter');
    expect(sent).toEqual(['se']);
  });
});
