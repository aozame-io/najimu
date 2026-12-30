/** The words beside the numbers, and what lets a tap show both. */
import { afterEach, expect, test } from 'bun:test';

import { setupDom } from '../../../tests/support/dom';
import { all, clear, draw, one } from '../../../tests/support/stage';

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

test('single bars have a color of their own, on hover too', () => {
  const data = [
    { month: 'Jan', orders: 4, returns: 1, color: 'grey' },
    { month: 'Feb', orders: 5, returns: 1, color: 3 },
    { month: 'Mar', orders: 6, returns: 1, color: { light: 'navy', dark: 'aqua' } },
    { month: 'Apr', orders: 7, returns: 1 },
    { month: 'May', orders: 8, returns: 1, color: 12 },
  ];
  const orders = { key: 'orders', label: 'Orders', rowColor: 'color' };
  const own = ['grey', 'var(--najimu-chart-3)', 'light-dark(navy, aqua)', '', ''];
  const marks = (selector: string): string[] =>
    all(selector).map((el) => el.style.getPropertyValue('--mark'));
  [false, true].forEach((stacked) => {
    draw(charts.BarChart, { ...bar, data, stacked, series: [orders, RETURNS] });
    expect(marks('.najimu-bar').filter((_, at) => at % 2 === 0)).toEqual(own);
    // The other series keeps its color
    expect(new Set(marks('.najimu-bar').filter((_, at) => at % 2 === 1)).size).toBe(1);
    expect(marks('.najimu-tip .najimu-key').filter((_, at) => at % 2 === 0)).toEqual(own);
  });
  expect(marks('.najimu-legend .najimu-key')[0]).toBe('');
});

test('a ranking says what a row is about, and has a dash where there is no number', () => {
  draw(charts.BarList, {
    label: 'Answers in time',
    items: [
      { label: 'Ren', value: 0.8, note: 'of 40 calls' },
      { label: 'Yui', value: null, note: 0 },
      { label: 'Sora', value: 0 },
    ],
  });
  expect(texts('li')).toEqual(['Ren of 40 calls 0.8', 'Yui 0 –', 'Sora 0']);
  expect(all('.najimu-bar').map((el) => el.style.width)).toEqual(['100%', '0%', '0%']);
  draw(charts.BarList, { label: 'None', items: [{ label: 'Ren', value: null }] });
  expect(texts('li')).toEqual(['Ren –']);
});
