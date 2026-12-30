/** Charts that are as high as what they are in, for widgets that people resize. */
import { afterEach, expect, test } from 'bun:test';

import { setupDom } from '../../../tests/support/dom';
import { clear, draw, one } from '../../../tests/support/stage';

setupDom();
const { DonutChart, LineChart, ScatterChart, TimeSeriesChart, Treemap } =
  await import('../src/index');
afterEach(clear);

const label = 'Orders';
const data = [
  { at: '2026-07-01T10:00:00', n: 1 },
  { at: '2026-07-01T11:00:00', n: 3 },
];
const series = [{ key: 'n', label }];
const items = [
  { label: 'Online', value: 3 },
  { label: 'Store', value: 1 },
];
const CHARTS: Record<string, (height: number | 'fill') => void> = {
  LineChart: (height) => draw(LineChart, { label, data, x: 'at', series, height }),
  TimeSeriesChart: (height) => draw(TimeSeriesChart, { label, data, x: 'at', series, height }),
  ScatterChart: (height) =>
    draw(ScatterChart, {
      label,
      data,
      name: 'at',
      x: { key: 'n', label },
      y: { key: 'n', label },
      height,
    }),
  Treemap: (height) => draw(Treemap, { label, items, height }),
};
const chart = (): HTMLElement => one('[style*="--plot-height"]');

test.each(Object.keys(CHARTS))('%s has its height in pixels, or fills its place', (name) => {
  CHARTS[name]?.(120);
  expect(chart().style.getPropertyValue('--plot-height')).toBe('120px');
  expect(chart().classList.contains('is-filling')).toBe(false);
  clear();
  CHARTS[name]?.('fill');
  expect(chart().style.getPropertyValue('--plot-height')).toBe('100%');
  expect(chart().classList.contains('is-filling')).toBe(true);
});

test('the ring of a DonutChart fills its place only when it is told to', () => {
  draw(DonutChart, { label, items });
  expect(one('.najimu-donut').className).not.toContain('is-filling');
  clear();
  draw(DonutChart, { label, items, height: 'fill' as const });
  expect(one('.najimu-donut').className).toContain('is-filling');
});
