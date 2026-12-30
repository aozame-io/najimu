/** The time series chart: what is drawn of its rows, what the pointer and the keys do, and what is read. */
import { afterEach, beforeEach, describe, expect, mock, spyOn, test } from 'bun:test';

import { setupDom, waitFor } from '../../../tests/support/dom';
import { all, clear, draw, one } from '../../../tests/support/stage';
import type { TimeSeriesChartProps, TimeSpan } from '../src/index';
import { timeText } from '../src/time/times';

setupDom();
const { TimeSeriesChart } = await import('../src/index');

const DATA = [
  { at: '2026-12-22T09:00', p50: 10, p95: 40 },
  { at: '2026-12-22T09:01', p50: 20, p95: 80 },
  { at: '2026-12-22T09:02', p50: 30, p95: null },
  { at: '2026-12-22T09:03', p50: 20, p95: 60 },
  { at: '2026-12-22T09:04', p50: 10, p95: 100 },
];
const base: TimeSeriesChartProps = {
  label: 'Latency',
  data: DATA,
  x: 'at',
  series: [
    { key: 'p50', label: 'p50' },
    { key: 'p95', label: 'p95' },
  ],
  locale: 'en-GB',
};
const utc = (text: string): number => Date.parse(`2026-12-22T${text}Z`);
const texts = (selector: string): string[] => all(selector).map((el) => el.textContent);
const paths = (selector: string): (string | null)[] =>
  all(selector).map((el) => el.getAttribute('d'));

const show = (props: Partial<TimeSeriesChartProps> = {}): void =>
  draw<TimeSeriesChartProps>(TimeSeriesChart, { ...base, ...props });

/** Draws the chart and waits until it can be used; its plot is 400 × 200 pixels. */
async function live(props: Partial<TimeSeriesChartProps> = {}): Promise<HTMLElement> {
  show(props);
  await waitFor(() => all('[role="slider"]').length > 0);
  return one('[role="slider"]');
}
const point = (type: string, x: number, more: PointerEventInit = {}): void => {
  one('[role="slider"]').dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      clientX: x,
      clientY: 50,
      pointerType: 'mouse',
      ...more,
    }),
  );
};
const press = (key: string, more: KeyboardEventInit = {}): KeyboardEvent => {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...more });
  one('[role="slider"]').dispatchEvent(event);
  return event;
};
const said = (): string => one('[role="slider"]').getAttribute('aria-valuetext') ?? '';
const saysAt = (time: string): Promise<void> => waitFor(() => said().includes(time));

beforeEach(() => {
  spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(0, 0, 400, 200),
  );
  HTMLElement.prototype.setPointerCapture = mock(() => undefined);
});
afterEach(clear);

describe('a time series chart', () => {
  test('draws a line for each series, with a gap where nothing was measured', () => {
    show();
    expect(paths('.najimu-line')).toEqual([
      'M0 90L25 80L50 70L75 80L100 90',
      'M0 60L25 20M75 40L100 0',
    ]);
    expect(all('.najimu-area')).toHaveLength(0);
    expect(texts('.najimu-moment')).toEqual(['9:00', '9:01', '9:02', '9:03', '9:04']);
    expect(texts('.najimu-tick')).toEqual(['0', '20', '40', '60', '80', '100']);
  });
  test('puts rows in the order of their time, and leaves out those without one', () => {
    show({ data: [...DATA.toReversed(), { at: null, p50: 9 }] });
    expect(paths('.najimu-line')[0]).toBe('M0 90L25 80L50 70L75 80L100 90');
  });
  test('a time with a zone is an error that says how to write it', () => {
    spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => show({ data: [{ at: '2026-12-22T09:00Z', p50: 1 }] })).toThrow('TimeSeriesChart');
  });
  test('a row between two gaps is a dot', () => {
    const data = [null, 5, null].map((p50, at) => ({ at: `2026-12-22T09:0${at}`, p50 }));
    show({ data, series: [{ key: 'p50', label: 'p50' }] });
    expect(paths('.najimu-line')).toEqual(['M50 0h0']);
  });
  test('`from` and `to` are the ends, and lines go on to them from the rows outside', () => {
    show({ from: '2026-12-22T09:01:30', to: '2026-12-22T09:03:30' });
    expect(paths('.najimu-line')[0]).toBe('M-25 66.67L25 50L75 66.67L125 83.33');
    expect(all('tbody tr')).toHaveLength(2);
  });
  test('stacked, each series stands on the one before', () => {
    show({ stacked: true });
    expect(one('.najimu-area.is-stacked')).toBeDefined();
    expect(paths('.najimu-line')[1]).toBe('M0 66.67L25 33.33M75 46.67L100 26.67');
  });
  test('bars are whole at the ends, and as wide as their time', () => {
    show({ shape: 'bar', series: [{ key: 'p50', label: 'p50' }] });
    expect(paths('.najimu-bars')[0]).toStartWith('M2 100h16V66.67h-16ZM22 100h16V33.33h-16Z');
  });
  test('on a logarithmic axis, what is not above zero is a gap', () => {
    const data = [1, 0, 100].map((p50, at) => ({ at: `2026-12-22T09:0${at}`, p50 }));
    show({ data, log: true, series: [{ key: 'p50', label: 'p50' }] });
    expect(paths('.najimu-line')).toEqual(['M0 100h0M100 0h0']);
  });
  test('shows what happened, and says it', () => {
    show({
      events: [
        { at: '2026-12-22T09:01', label: 'Release 4.2' },
        { at: '2026-12-22T09:02', to: '2026-12-22T09:03', label: 'Outage', color: 8 },
        { at: '2026-12-21T09:02', label: 'Yesterday' },
      ],
    });
    expect(all('.najimu-event').map((el) => el.getAttribute('style'))).toEqual([
      'left: 25%;',
      'left: 50%; right: 25%; --mark: var(--najimu-chart-8);',
    ]);
    expect(texts('.najimu-hidden').join('|')).toContain('Release 4.2');
    expect(texts('.najimu-hidden').join('|')).not.toContain('Yesterday');
  });
});

describe('its table', () => {
  test('has each row while there are few', () => {
    show();
    expect(texts('thead th')).toEqual(['Time', 'p50', 'p95']);
    expect(all('tbody tr')).toHaveLength(5);
  });
  test('says what they are together when there are many', () => {
    const data = Array.from({ length: 500 }, (_, at) => ({
      at: timeText(utc('09:00:00') + at * 1000),
      p50: at,
    }));
    show({ data });
    expect(texts('thead th')).toEqual(['Last', 'Min', 'Mean', 'Max']);
    expect(texts('tbody tr')).toEqual(['p504990250499', 'p95']);
  });
  test('`stats` puts such numbers beside the names', () => {
    show({ stats: ['max', 'last'], table: false });
    expect(texts('.najimu-stats tbody tr')).toEqual(['p503010', 'p95100100']);
  });
});

describe('the pointer', () => {
  test('shows the numbers of the nearest time', async () => {
    await live();
    point('pointermove', 110);
    await saysAt('9:01');
    expect(said()).toEndWith('p50 20, p95 80');
    expect(one('.najimu-now').getAttribute('style')).toBe('left: 25%;');
    expect(texts('.najimu-tip b')).toEqual(['20', '80']);
    point('pointermove', 390);
    await waitFor(() => texts('.najimu-tip b')[1] === '100');
    point('pointerleave', 390);
    await waitFor(() => all('.najimu-tip').length === 0);
  });
  test('names the largest of many series, and says how many more there are', async () => {
    const keys = Array.from({ length: 14 }, (_, at) => `h${at}`);
    await live({
      data: DATA.map(({ at }) =>
        Object.fromEntries<string | number>([
          ['at', at],
          ...keys.map((key, n): [string, number] => [key, n]),
        ]),
      ),
      series: keys.map((key) => ({ key, label: key })),
    });
    point('pointermove', 10);
    await waitFor(() => all('.najimu-tip b').length === 10);
    expect(texts('.najimu-tip b')[0]).toBe('13');
    expect(one('.najimu-tip').textContent).toEndWith('4 more');
  });
  test('a drag marks a part, in either direction', async () => {
    const onZoom = mock<(span: TimeSpan) => void>();
    await live({ onZoom });
    point('pointerdown', 300);
    point('pointermove', 100);
    await waitFor(() => all('.najimu-marked').length === 1);
    expect(one('.najimu-marked').getAttribute('style')).toBe('left: 25%; right: 25%;');
    point('pointerup', 100);
    expect(onZoom.mock.calls).toEqual([
      [{ from: '2026-12-22T09:01:00', to: '2026-12-22T09:03:00' }],
    ]);
    await waitFor(() => all('.najimu-marked').length === 0);
  });
  test('a click, a drag that Escape ends, and a finger do not zoom', async () => {
    const onZoom = mock<(span: TimeSpan) => void>();
    await live({ onZoom });
    point('pointerdown', 100);
    point('pointermove', 102);
    point('pointerup', 102);
    point('pointerdown', 100);
    point('pointermove', 300);
    await waitFor(() => all('.najimu-marked').length === 1);
    press('Escape');
    point('pointerup', 300);
    point('pointerdown', 100, { pointerType: 'touch' });
    point('pointermove', 300, { pointerType: 'touch' });
    point('pointerup', 300, { pointerType: 'touch' });
    expect(onZoom).not.toHaveBeenCalled();
  });
});

describe('the keyboard', () => {
  test('begins at the newest time and goes along the rows', async () => {
    const slider = await live();
    expect(slider.getAttribute('aria-valuenow')).toBe('5');
    expect(press('ArrowLeft').defaultPrevented).toBe(true);
    await waitFor(() => all('.najimu-tip').length === 1);
    expect(said()).toContain('9:04');
    press('ArrowLeft');
    await saysAt('9:03');
    press('Home');
    await saysAt('9:00');
    press('ArrowLeft');
    await saysAt('9:00');
    expect(press('a').defaultPrevented).toBe(false);
    press('Escape');
    await waitFor(() => all('.najimu-tip').length === 0);
  });
  test('marks a part with Shift, and zooms with Enter', async () => {
    const onZoom = mock<(span: TimeSpan) => void>();
    await live({ onZoom });
    press('ArrowLeft');
    await waitFor(() => all('.najimu-tip').length === 1);
    press('ArrowLeft', { shiftKey: true });
    await saysAt('9:03');
    press('ArrowLeft', { shiftKey: true });
    await saysAt('9:02');
    expect(said()).toContain('Enter');
    press('Enter');
    expect(onZoom.mock.calls).toEqual([
      [{ from: '2026-12-22T09:02:00', to: '2026-12-22T09:04:00' }],
    ]);
  });
});

describe('the legend', () => {
  test('hides and shows a series, and the axis follows', async () => {
    await live();
    const button = (): HTMLElement => one('.najimu-legend li:nth-child(2) button');
    expect(button().getAttribute('aria-pressed')).toBe('true');
    button().click();
    await waitFor(() => all('.najimu-line').length === 1);
    expect(button().getAttribute('aria-pressed')).toBe('false');
    expect(texts('.najimu-tick').at(-1)).toBe('30');
    expect(said()).not.toContain('p95');
    button().click();
    await waitFor(() => all('.najimu-line').length === 2);
  });
});

test('charts of one group show the time together', async () => {
  const { h } = await import('preact');
  const Pair = () => [
    h(TimeSeriesChart, { ...base, group: 'service', key: 'a' }),
    h(TimeSeriesChart, { ...base, group: 'service', key: 'b' }),
    h(TimeSeriesChart, { ...base, group: 'other', key: 'c' }),
  ];
  draw(Pair as never, {});
  await waitFor(() => all('[role="slider"]').length === 3);
  point('pointermove', 100);
  await waitFor(() => all('.najimu-now').length === 2);
  expect(all('.najimu-tip')).toHaveLength(1);
  point('pointerleave', 100);
  await waitFor(() => all('.najimu-now').length === 0);
});
