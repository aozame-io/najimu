/** A day with a time in one control, and going far in a calendar. */
import { afterEach, beforeEach, describe, expect, mock, test } from 'bun:test';

import { get, standInForPopovers } from '../../../../tests/support/chooseLists';
import { flush, setupDom } from '../../../../tests/support/dom';
import type { ComponentChildren } from '../../../../tests/support/preact';

setupDom();
const { jsx, render } = await import('../../../../tests/support/preact');
const ui = await import('../../src/jsx/index');

beforeEach(standInForPopovers);
afterEach(() => render(null, document.body));
const draw = async (view: ComponentChildren): Promise<void> => {
  render(view, document.body);
  await flush(60);
};
const part = (name: string): HTMLInputElement =>
  get(`input[data-part="${name}"]`) as HTMLInputElement;
const write = async (texts: Record<string, string>): Promise<void> => {
  Object.entries(texts).forEach(([name, text]) => {
    part(name).value = text;
    part(name).dispatchEvent(new Event('input', { bubbles: true }));
  });
  await flush(60);
};
const choose = async (name: string, value: string): Promise<void> => {
  const list = get(`select[aria-label="${name}"]`) as HTMLSelectElement;
  list.value = value;
  list.dispatchEvent(new Event('change', { bubbles: true }));
  await flush(60);
};

describe('DateTimePicker', () => {
  const PROPS = { locale: 'en-GB', 'aria-label': 'Start' };

  test('tells the app once both the day and the time are there', async () => {
    const onChange = mock();
    await draw(jsx(ui.DateTimePicker, { ...PROPS, onChange, name: 'start' }));
    await write({ day: '22', month: '12', year: '2026' });
    expect(onChange.mock.calls.filter(([value]) => value !== undefined)).toEqual([]);
    expect(part('day').value).toBe('22');
    await write({ hour: '09', minute: '30' });
    expect(onChange.mock.calls.at(-1)).toEqual(['2026-12-22T09:30']);
    expect((get('input[name="start"]') as HTMLInputElement).value).toBe('2026-12-22T09:30');
    await write({ minute: '' });
    expect(onChange.mock.calls.at(-1)).toEqual([undefined]);
    expect(part('year').value).toBe('2026');
  });

  test('the press that enters a part leaves its digits selected, and the next one is the browser’s', async () => {
    await draw(jsx(ui.DateTimePicker, { ...PROPS, value: '2026-12-22T09:30', onChange: mock() }));
    const isLeftAlone = (): boolean =>
      part('day').dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true }));
    part('day').focus();
    // Safari would put the caret between the digits (e2e/browserTyping.spec.ts sees that)
    expect(isLeftAlone()).toBe(false);
    expect(isLeftAlone()).toBe(true);
  });

  test('the value of the app shows, and goes when the app takes it away', async () => {
    const onChange = mock();
    await draw(jsx(ui.DateTimePicker, { ...PROPS, value: '2026-12-22T09:30', onChange }));
    expect([part('day').value, part('hour').value]).toEqual(['22', '09']);
    await draw(jsx(ui.DateTimePicker, { ...PROPS, value: undefined, onChange }));
    expect([part('day').value, part('hour').value]).toEqual(['', '']);
    // A time zone would make it another time here
    await draw(jsx(ui.DateTimePicker, { ...PROPS, value: '2026-12-22T09:30Z', onChange }));
    expect(part('hour').value).toBe('');
  });

  test.each([
    ['2026-12-22T09:00', '2026-12-22T18:00', '2026-12-22T08:59', true],
    ['2026-12-22T09:00', '2026-12-22T18:00', '2026-12-22T09:00', false],
    ['2026-12-22T09:00', '2026-12-22T18:00', '2026-12-22T18:01', true],
    ['2026-12-22', '2026-12-23', '2026-12-23T23:59', false],
    ['2026-12-22', '2026-12-23', '2026-12-24T00:00', true],
  ])('from %s to %s, %s is wrong: %p', async (min, max, value, isWrong) => {
    await draw(jsx(ui.DateTimePicker, { ...PROPS, min, max, value, onChange: mock() }));
    expect(part('hour').getAttribute('aria-invalid')).toBe(isWrong ? 'true' : null);
  });

  test('the parts are named, also in a FormField, and a reset takes both back', async () => {
    await draw(
      jsx('form', {
        children: jsx(ui.FormField, {
          label: 'Start',
          children: (control) =>
            jsx(ui.DateTimePicker, {
              ...control,
              locale: 'en-GB',
              defaultValue: '2026-12-22T09:30',
            }),
        }),
      }),
    );
    const group = get('[role="group"]');
    expect(get(`[id="${group.getAttribute('aria-labelledby') ?? ''}"]`).textContent).toBe('Start');
    expect(part('hour').getAttribute('aria-label')).toBe('hour Time');
    await write({ hour: '10' });
    await write({ day: '' });
    (get('form') as HTMLFormElement).reset();
    await flush(60);
    expect([part('day').value, part('hour').value]).toEqual(['22', '09']);
  });
});

test('a MonthSelect that the app empties is empty', async () => {
  const props = { min: '2026-01', max: '2027-12', locale: 'en', onChange: mock() };
  await draw(jsx(ui.MonthSelect, { ...props, value: '2026-03' }));
  await choose('Month', '04');
  await draw(jsx(ui.MonthSelect, { ...props, value: '2026-04' }));
  await draw(jsx(ui.MonthSelect, { ...props, value: undefined }));
  expect([...document.querySelectorAll('select')].map(({ value }) => value)).toEqual(['', '']);
});

describe('going far in a calendar', () => {
  const PROPS = { locale: 'en-US', today: '2026-12-22', value: undefined, onChange: mock() };
  const title = (): string | null => get('[aria-live="polite"]').textContent;

  test('jumps to a month and a year, within min and max', async () => {
    const onMonthChange = mock();
    await draw(
      jsx(ui.Calendar, {
        ...PROPS,
        jumps: true,
        min: '1990-05-10',
        max: '2026-12-31',
        onMonthChange,
      }),
    );
    expect(onMonthChange.mock.calls).toEqual([[{ start: '2026-12-01', end: '2026-12-31' }]]);
    await choose('Year', '1990');
    expect(title()).toBe('December 1990');
    const off = [...document.querySelectorAll<HTMLOptionElement>('select option:disabled')];
    expect(off.map(({ value }) => value)).toEqual(['1', '2', '3', '4']);
    await choose('Month', '5');
    expect(title()).toBe('May 1990');
    expect(onMonthChange.mock.calls.at(-1)).toEqual([{ start: '1990-05-01', end: '1990-05-31' }]);
    expect(get('[data-day][tabindex="0"]').dataset['day']).toBe('1990-05-22');
  });

  test('without min and max, the years around today', async () => {
    await draw(jsx(ui.Calendar, { ...PROPS, jumps: true, locale: 'ja-JP' }));
    const [years] = [...document.querySelectorAll('select')];
    expect(years?.getAttribute('aria-label')).toBe('年');
    expect(years?.options).toHaveLength(111);
  });

  test('not where the months are others', async () => {
    const onMonthChange = mock();
    await draw(jsx(ui.Calendar, { ...PROPS, jumps: true, locale: 'fa-IR', onMonthChange }));
    expect(document.querySelector('select')).toBeNull();
    expect(onMonthChange.mock.calls).toEqual([[{ start: '2026-12-22', end: '2027-01-20' }]]);
  });

  test('choosing a day in the month that shows tells nothing new', async () => {
    const onMonthChange = mock();
    await draw(jsx(ui.Calendar, { ...PROPS, onMonthChange }));
    get('[data-day="2026-12-24"]').click();
    await flush(60);
    expect(onMonthChange).toHaveBeenCalledTimes(1);
  });
});
