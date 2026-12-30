/** A bar chart with a line over the bars. */
import { afterEach, expect, test } from 'bun:test';

import { setupDom } from '../../../tests/support/dom';
import { all, clear, draw, one } from '../../../tests/support/stage';
import type { ChartSeries } from '../src/shared/data';

setupDom();
const charts = await import('../src/index');

afterEach(clear);

const BOTH: ChartSeries[] = [
  { key: 'orders', label: 'Orders' },
  { key: 'returns', label: 'Returns' },
];
const PLAN: ChartSeries = { key: 'plan', label: 'Plan', shape: 'line' };
const bar = { label: 'Orders by month', x: 'month' };

const texts = (selector: string): string[] => all(selector).map((el) => el.textContent);

test('a series with the shape of a line is over the bars, and takes no place beside them', () => {
  const mean = { key: 'mean', label: 'Mean', shape: 'line', dashed: true } as const;
  const data = [
    { month: 'Jan', orders: 40, returns: 10, mean: null },
    { month: 'Feb', orders: 60, returns: 20, mean: 100 },
    { month: 'Mar', orders: 20, returns: 10, mean: 50 },
  ];
  draw(charts.BarChart, { ...bar, data, series: [...BOTH, mean] });
  expect(all('.najimu-column')[0]?.querySelectorAll('.najimu-bars > span')).toHaveLength(2);
  // The axis reaches the line: 0 to 100. Once for the edge around it, and once for itself
  const line = 'M50 0L83.33 50';
  expect(all('path').map((path) => path.getAttribute('d'))).toEqual([line, line]);
  expect(texts('li')).toEqual(['Orders', 'Returns', 'Mean']);
  expect(all('li .najimu-key').map((key) => key.classList.contains('is-line'))).toEqual([
    false,
    false,
    true,
  ]);
  expect(texts('tbody tr')).toEqual(['Jan4010', 'Feb6020100', 'Mar201050']);
  // On hover there is a point on the line, and only there
  expect(all('.najimu-dot')).toHaveLength(2);

  // It is no part of a stack
  draw(charts.BarChart, { ...bar, stacked: true, data, series: [...BOTH, mean] });
  expect(all('.najimu-bar')).toHaveLength(6);
  expect(texts('.najimu-tick').at(-1)).toBe('100');
});

test('over shares, a line is a share itself, and has no share of the bars', () => {
  draw(charts.BarChart, {
    ...bar,
    stacked: 'share' as const,
    data: [{ month: 'Jan', orders: 30, returns: 10, plan: 0.5 }],
    series: [...BOTH, PLAN],
  });
  expect(texts('.najimu-tip b')).toEqual(['30', '10', '50%']);
  expect(texts('.najimu-tip .najimu-note')).toEqual(['75%', '25%']);
  expect(one('.najimu-dot').getAttribute('style')).toContain('bottom: 50%');
  expect(texts('tbody tr')).toEqual(['Jan30 75%10 25%50%']);
});
