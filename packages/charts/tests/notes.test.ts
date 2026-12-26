/** The words beside the numbers, and what lets a tap show both. */
import { afterEach, expect, test } from 'bun:test';

import { setupDom } from '../../../tests/dom';
import { all, clear, draw, one } from '../../../tests/stage';

setupDom();
const charts = await import('../src/index');

afterEach(clear);

const RETURNS = { key: 'returns', label: 'Returns' };
const bar = {
  label: 'Orders by month',
  data: [{ month: 'Jan', orders: 420, returns: 31 }],
  x: 'month',
  series: [{ key: 'orders', label: 'Orders' }],
};
const texts = (selector: string): string[] => all(selector).map((el) => el.textContent);

test('a few words about a number come after it, on hover and in the table', () => {
  const data = [
    { month: 'Jan', share: 0.75, of: 'of 4 calls', returns: 3 },
    { month: 'Feb', share: 0.5, returns: 2 },
    { month: 'Mar', of: 'no calls', returns: 1 },
  ];
  const share = { key: 'share', label: 'In time', note: 'of' };
  const given = { ...bar, data, series: [share, RETURNS] };
  draw(charts.BarChart, given);
  const table = ['Jan0.75 of 4 calls3', 'Feb0.52', 'Mar no calls1'];
  expect(texts('.najimu-tip .najimu-note')).toEqual(['of 4 calls', 'no calls']);
  expect(texts('tbody tr')).toEqual(table);
  draw(charts.LineChart, given);
  expect(texts('.najimu-tip .najimu-note')).toEqual(['of 4 calls', 'no calls']);
  expect(texts('tbody tr')).toEqual(table);
});

test('a tap has something to land on for the hover of iPhones, and the Tab key does not stop there', () => {
  draw(charts.BarChart, bar);
  expect(one('figure').getAttribute('tabindex')).toBe('-1');
  draw(charts.LineChart, bar);
  expect(one('figure').getAttribute('tabindex')).toBe('-1');
  // The plot is hidden from screen readers, so nothing in it may take the focus
  expect(all('[aria-hidden] [tabindex]')).toEqual([]);
  draw(charts.Heatmap, { label: 'Busy', columns: ['9'], rows: [{ label: 'Mon', values: [1] }] });
  expect(one('figure').getAttribute('tabindex')).toBe('-1');
});
