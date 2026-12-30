/** What a color means, a press on a bar, a point or a part, and bars as shares of a whole. */
import { afterEach, describe, expect, mock, test } from 'bun:test';

import { flush, setupDom } from '../../../tests/support/dom';
import { all, clear, draw, one } from '../../../tests/support/stage';

setupDom();
const charts = await import('../src/index');
const { act } = await import('preact/test-utils');

afterEach(clear);

const texts = (selector: string): string[] => all(selector).map((el) => el.textContent.trim());
const marks = (selector: string): string[] =>
  all(selector).map((el) => el.style.getPropertyValue('--mark'));
const DATA = [
  { day: 'Mon', orders: 4, returns: 1, state: 'grey' },
  { day: 'Tue', orders: 5, returns: 3, state: 2 },
  { day: 'Wed', orders: 6, returns: null },
];
const chart = { label: 'Orders by day', data: DATA, x: 'day' };
const orders = { key: 'orders', label: 'Orders', rowColor: 'state' };
const returns = { key: 'returns', label: 'Returns' };
const rowColors = [
  { color: 'grey', label: 'Holiday' },
  { color: 2 as const, label: 'Sale' },
];

describe('the names of colors of single bars', () => {
  test('are in the legend, on hover and in the table', () => {
    draw(charts.BarChart, { ...chart, series: [{ ...orders, rowColors }] });
    expect(texts('.najimu-legend li')).toEqual(['Orders', 'Holiday', 'Sale']);
    expect(marks('.najimu-legend .najimu-key')).toEqual(['', 'grey', 'var(--najimu-chart-2)']);
    expect(texts('.najimu-tip .najimu-note')).toEqual(['Holiday', 'Sale']);
    expect(texts('tbody tr')).toEqual(['Mon4 Holiday', 'Tue5 Sale', 'Wed6']);
  });

  test('leave out the series when none of its bars has its color', () => {
    const data = DATA.slice(0, 2);
    draw(charts.BarChart, { ...chart, data, series: [{ ...orders, rowColors }] });
    expect(texts('.najimu-legend li')).toEqual(['Holiday', 'Sale']);
    // Beside another series each keeps its own
    draw(charts.BarChart, { ...chart, series: [{ ...orders, rowColors }, returns] });
    expect(texts('.najimu-legend li')).toEqual(['Orders', 'Holiday', 'Sale', 'Returns']);
  });

  test('go after the note, and a color without a name changes nothing', () => {
    const data = [{ day: 'Mon', orders: 4, state: 'grey', of: 'of 9' }];
    const noted = { ...orders, note: 'of' };
    draw(charts.BarChart, { ...chart, data, series: [{ ...noted, rowColors }] });
    expect(texts('tbody tr')).toEqual(['Mon4 of 9, Holiday']);
    draw(charts.BarChart, { ...chart, data, series: [noted] });
    expect(texts('tbody tr')).toEqual(['Mon4 of 9']);
    expect(all('.najimu-legend')).toEqual([]);
  });

  test('are for bars only, and `legend` still decides', () => {
    draw(charts.LineChart, { ...chart, series: [{ ...orders, rowColors }] });
    expect(all('.najimu-legend')).toEqual([]);
    expect(texts('tbody tr')).toEqual(['Mon4', 'Tue5', 'Wed6']);
    draw(charts.BarChart, { ...chart, legend: false, series: [{ ...orders, rowColors }] });
    expect(all('.najimu-legend')).toEqual([]);
  });
});

describe('a press', () => {
  [charts.BarChart, charts.LineChart].forEach((Chart) => {
    test(`on a place of ${Chart.name} opens its row`, () => {
      const onOpen = mock();
      draw(Chart, { ...chart, series: [orders, returns], onOpen });
      const names = all('button').map((el) => el.getAttribute('aria-label'));
      expect(names).toEqual([
        'Mon, Orders 4, Returns 1',
        'Tue, Orders 5, Returns 3',
        'Wed, Orders 6, Returns –',
      ]);
      void act(() => all('button')[1]?.click());
      expect(onOpen.mock.calls).toEqual([[DATA[1]]]);
      // What can be pressed is not hidden from screen readers, and what it says is not read twice
      expect(all('[aria-hidden] button')).toEqual([]);
      expect(all('.najimu-tip-line:not([aria-hidden])')).toEqual([]);
    });
  });

  test('has one stop for the Tab key, and the arrows go on from it', () => {
    draw(charts.BarChart, { ...chart, series: [orders], onOpen: mock() });
    const press = (key: string, more = {}): void => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...more });
      void act(() => void document.activeElement?.dispatchEvent(event));
    };
    const at = (): number => all('button').indexOf(one('button:focus'));
    const stops = (): string[] => all('button').map((el) => String(el.tabIndex));
    void act(() => all('button')[0]?.focus());
    const went = ['ArrowRight', 'End', 'ArrowRight', 'ArrowLeft', 'Home', 'ArrowLeft'].map(
      (key) => {
        press(key);
        return at();
      },
    );
    expect(went).toEqual([1, 2, 2, 1, 0, 0]);
    press('ArrowRight', { ctrlKey: true });
    expect(at()).toBe(0);
    press('End');
    expect(stops()).toEqual(['-1', '-1', '0']);
    // With fewer rows there is still a stop
    draw(charts.BarChart, { ...chart, data: DATA.slice(0, 1), series: [orders], onOpen: mock() });
    expect(stops()).toEqual(['0']);
  });

  test('shows the numbers of the place with the focus, until Escape', async () => {
    draw(charts.BarChart, { ...chart, series: [orders], onOpen: mock() });
    await flush(80); // it starts listening in an effect
    const isQuiet = (): boolean => one('figure').classList.contains('is-quiet');
    void act(() => all('button')[0]?.focus());
    void act(() => void document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
    expect(isQuiet()).toBe(true);
    void act(() => all('button')[1]?.focus());
    expect(isQuiet()).toBe(false);
  });

  test('on a part of a ring, or on its name, opens it', () => {
    const items = [
      { label: 'Online', value: 3 },
      { label: 'Store', value: 1 },
    ];
    const onOpen = mock();
    draw(charts.DonutChart, { label: 'Orders', items, onOpen });
    expect(texts('li button')).toEqual(['Online 3 75%', 'Store 1 25%']);
    void act(() => all('button')[0]?.click());
    void act(
      () => void all('circle')[2]?.dispatchEvent(new MouseEvent('click', { bubbles: true })),
    );
    expect(onOpen.mock.calls).toEqual([[items[0]], [items[1]]]);
    draw(charts.DonutChart, { label: 'Orders', items });
    expect(all('button')).toEqual([]);
  });
});

describe('bars as shares of a whole', () => {
  const given = { ...chart, series: [{ key: 'orders', label: 'Orders' }, returns] };

  test('are all as high, and say the number and its share', () => {
    draw(charts.BarChart, { ...given, stacked: 'share' as const });
    expect(texts('.najimu-tick')).toEqual(['0%', '20%', '40%', '60%', '80%', '100%']);
    expect(all('.najimu-bar').map((el) => el.style.height)).toEqual([
      '80%',
      'calc(20% - 2px)',
      '62.5%',
      'calc(37.5% - 2px)',
      '100%',
    ]);
    expect(texts('tbody tr')).toEqual(['Mon4 80%1 20%', 'Tue5 63%3 38%', 'Wed6 100%']);
  });

  test('have marks that are shares, and nothing for what is no part of a whole', () => {
    const data = [
      { day: 'Mon', orders: 2, returns: -1 },
      { day: 'Tue', orders: 0, returns: 0 },
    ];
    const goal = [{ value: 0.5, label: 'Half' }];
    draw(charts.BarChart, { ...given, data, marks: goal, stacked: 'share' as const });
    expect(document.body.textContent).toContain('Half: 50%');
    expect(texts('tbody tr')).toEqual(['Mon2 100%-1 0%', 'Tue00']);
    expect(all('.najimu-bar')).toHaveLength(1);
  });
});
