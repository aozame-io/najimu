/** The panel of `TimeRangePicker`: a last while with one press, or from one time to another. */
import { afterEach, beforeAll, describe, expect, test } from 'bun:test';

import { act } from 'preact/test-utils';

import { setupDom } from '../../../tests/support/dom';
import { all, clear, draw, one } from '../../../tests/support/stage';
import type { TimeRange } from '../src/index';

setupDom();
// The browser of these tests has no popovers
beforeAll(() => {
  Object.assign(HTMLElement.prototype, { showPopover: () => {}, hidePopover: () => {} });
});
const { TimeRangePicker } = await import('../src/index');

afterEach(clear);

describe('the panel of a span', () => {
  const NINE = { from: '2026-12-22T09:00', to: '2026-12-22T10:00' };
  /** Opens or closes it, as the browser tells of it. */
  const turn = (newState: 'open' | 'closed'): void => {
    void act(() => {
      const panel = one('[role="dialog"]');
      Object.assign(panel, { matches: () => newState === 'open' });
      panel.dispatchEvent(new Event('toggle'));
    });
  };
  const show = (value: TimeRange): TimeRange[] => {
    const seen: TimeRange[] = [];
    const onChange = (range: TimeRange): void => void seen.push(range);
    // Drawn with its effects, which listen for the panel
    void act(() =>
      draw(TimeRangePicker, { defaultValue: value, onChange, timeZone: 'UTC', locale: 'en' }),
    );
    turn('open');
    return seen;
  };
  const fields = (): HTMLInputElement[] => all('form input') as HTMLInputElement[];
  const write = (at: number, text: string): void => {
    void act(() => {
      const field = fields()[at];
      if (field === undefined) throw new Error('no field');
      field.value = text;
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
  };
  const send = (): void => {
    void act(() => {
      one('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
  };

  const press = (name: string): void => {
    void act(() => {
      all('[role="dialog"] button')
        .find((el) => el.textContent === name)
        ?.click();
    });
  };

  test('a last while is taken with one press, and the one that is shown is marked', () => {
    const seen = show({ last: 'PT1H' });
    const marked = (): string[] =>
      all('[role="dialog"] [aria-pressed="true"]').map((el) => el.textContent);
    expect(marked()).toEqual(['Last 1 hour']);
    press('Last 7 days');
    expect(seen).toEqual([{ last: 'P7D' }]);
    expect(marked()).toEqual(['Last 7 days']);
  });
  test('from one time to another is taken as it was written', () => {
    const seen = show(NINE);
    expect(fields().map(({ value }) => value)).toEqual([NINE.from, NINE.to]);
    write(0, '2026-12-21T08:15');
    expect(seen).toEqual([]);
    send();
    expect(seen).toEqual([{ from: '2026-12-21T08:15', to: NINE.to }]);
  });
  test('an end that is not after the start is not taken, and says so once it was sent', () => {
    const seen = show(NINE);
    const text = 'The end has to be after the start';
    write(1, NINE.from);
    expect(one('form').textContent).not.toContain(text);
    send();
    expect(one('form').textContent).toContain(text);
    write(1, '');
    send();
    expect(seen).toEqual([]);
    write(1, '2026-12-22T09:01');
    expect(one('form').textContent).not.toContain(text);
    send();
    expect(seen).toEqual([{ from: NINE.from, to: '2026-12-22T09:01' }]);
  });
  test('seconds are asked for only where the span has some', () => {
    show({ from: '2026-12-22T09:00:00', to: '2026-12-22T09:00:30' });
    expect(fields().map((el) => [el.value, el.step])).toEqual([
      ['2026-12-22T09:00', '60'],
      ['2026-12-22T09:00:30', '1'],
    ]);
  });
  test('what was written and not sent is gone when it opens again', () => {
    show(NINE);
    write(0, '2026-12-01T00:00');
    turn('closed');
    turn('open');
    expect(fields()[0]?.value).toBe(NINE.from);
  });
});
