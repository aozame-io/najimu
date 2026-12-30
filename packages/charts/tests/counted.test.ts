/** The charts of what is counted: histogram, treemap and funnel. */
import { afterEach, describe, expect, test } from 'bun:test';

import { setupDom } from '../../../tests/support/dom';
import { all, clear, draw, one } from '../../../tests/support/stage';
import { binsOf, percentileInBins, percentileOf, placeInBins } from '../src/spread/bins';
import type { FunnelProps, HistogramProps, TreemapProps } from '../src/index';
import { squarify } from '../src/spread/squarify';

setupDom();
const { Funnel, Histogram, Treemap } = await import('../src/index');

afterEach(clear);

const texts = (selector: string): string[] => all(selector).map((el) => el.textContent);
const styles = (selector: string): string[] =>
  all(selector).map((el) => el.getAttribute('style') ?? '');

describe('bins', () => {
  test('hold every number once, between round numbers', () => {
    const bins = binsOf([0, 1, 5, 9.9, 10, 20, Number.NaN], 4);
    expect(bins).toEqual([
      { from: 0, to: 5, count: 2 },
      { from: 5, to: 10, count: 2 },
      { from: 10, to: 15, count: 1 },
      { from: 15, to: 20, count: 1 },
    ]);
    expect(binsOf([], 4)).toEqual([]);
    expect(binsOf([3, 3, 3], 4).reduce((sum, { count }) => sum + count, 0)).toBe(3);
  });
  test('hundredths fall on the right side of a line', () => {
    const bins = binsOf([0, 0.1, 0.2, 0.3, 0.4, 0.5], 5);
    expect(bins.map(({ count }) => count)).toEqual([1, 1, 1, 1, 2]);
  });
  test('many numbers are no problem', () => {
    const many = Array.from({ length: 300_000 }, (_, at) => at % 1000);
    expect(binsOf(many, 10).reduce((sum, { count }) => sum + count, 0)).toBe(300_000);
  });
  test('percentiles are of the numbers, or as near as bins can say', () => {
    const values = [5, 1, 3, 2, 4];
    expect([0, 0.5, 1].map((share) => percentileOf(values, share))).toEqual([1, 3, 5]);
    expect(percentileOf([1, 2], 0.5)).toBe(1.5);
    expect(percentileOf([], 0.5)).toBeNull();
    const bins = [
      { from: 0, to: 10, count: 50 },
      { from: 10, to: 100, count: 50 },
    ];
    expect([0.25, 0.5, 0.75].map((share) => percentileInBins(bins, share))).toEqual([5, 10, 55]);
    expect(percentileInBins([], 0.5)).toBeNull();
    // Each bin is half of the plot, although the second holds more
    expect([0, 10, 55, 100, 500].map((value) => placeInBins(bins, value))).toEqual([
      0, 50, 75, 100, 100,
    ]);
  });
});

describe('a histogram', () => {
  test('has a bar for each bin, lines at the percentiles, and says them', () => {
    draw<HistogramProps>(Histogram, {
      label: 'Response time',
      values: Array.from({ length: 101 }, (_, at) => at),
      count: 5,
      percentiles: [0.5, 0.95],
      xLabel: 'Time',
    });
    expect(all('.najimu-bar')).toHaveLength(5);
    expect(texts('.najimu-mark-name')).toEqual(['p50 50', 'p95 95']);
    expect(styles('.najimu-line')).toEqual(['left: 50%;', 'left: 95%;']);
    expect(texts('.najimu-hidden')).toContain('p95: 95');
    expect(texts('thead th')).toEqual(['Time', 'Count']);
    expect(texts('tbody tr')[0]).toBe('0–2020');
  });
  test('takes bins that are counted already', () => {
    draw<HistogramProps>(Histogram, {
      label: 'Response time',
      bins: [
        { from: 0, to: 0.1, count: 3 },
        { from: 0.1, to: 1, count: 0 },
      ],
      countLabel: 'Requests',
      empty: 'None',
    });
    expect(all('.najimu-bar')).toHaveLength(1);
    expect(texts('tbody tr')).toEqual(['0–0.13', '0.1–10']);
  });
  test('without numbers says so', () => {
    draw<HistogramProps>(Histogram, { label: 'Response time', values: [], empty: 'None' });
    expect(one('figure').textContent).toBe('None');
  });
});

describe('a treemap', () => {
  test('fills the place, each field as large as its number', () => {
    const sizes = [6, 6, 4, 3, 2, 2, 1];
    const boxes = squarify(sizes, 1.5);
    const areas = boxes.map(({ width, height }) => (width * height) / 100);
    areas.forEach((area, at) => expect(area).toBeCloseTo(((sizes[at] ?? 0) / 24) * 100, 1));
    boxes.forEach(({ left, top, width, height }) => {
      expect(left + width).toBeLessThanOrEqual(100.01);
      expect(top + height).toBeLessThanOrEqual(100.01);
      // Near to a square: that is what it is for
      expect(Math.max((width * 1.5) / height, height / (width * 1.5))).toBeLessThan(3);
    });
  });
  test('fields do not lie on each other', () => {
    const boxes = squarify([30, 20, 10, 8, 5, 5, 3, 1, 1], 2);
    const isApart = boxes.every((a, at) =>
      boxes
        .slice(at + 1)
        .every(
          (b) =>
            a.left + a.width <= b.left + 0.01 ||
            b.left + b.width <= a.left + 0.01 ||
            a.top + a.height <= b.top + 0.01 ||
            b.top + b.height <= a.top + 0.01,
        ),
    );
    expect(isApart).toBe(true);
  });
  const props: TreemapProps = {
    label: 'Disk',
    items: [
      { label: 'logs', value: 10, group: 'System' },
      { label: 'photos', value: 60, group: 'Files', href: '/photos' },
      { label: 'none', value: 0, group: 'Files' },
      { label: 'films', value: 30, group: 'Files' },
    ],
  };
  test('puts the largest first, by group and with a color for each', () => {
    draw(Treemap, props);
    expect(texts('.najimu-inside')).toEqual([
      'photos 60 Files',
      'films 30 Files',
      'logs 10 System',
    ]);
    expect(styles('.najimu-field').map((style) => style.split('--mark: ')[1])).toEqual([
      'var(--najimu-chart-1);',
      'var(--najimu-chart-1);',
      'var(--najimu-chart-2);',
    ]);
    expect(texts('.najimu-tip span')).toContain('Files · 60 · 60%');
    expect(one('a').getAttribute('href')).toBe('/photos');
  });
  test('without groups has one color, and without numbers says so', () => {
    draw(Treemap, { label: 'Disk', items: [{ label: 'a', value: 1 }] });
    expect(all('.najimu-legend')).toHaveLength(0);
    expect(styles('.najimu-field')[0]).toContain('left: 0%; top: 0%; width: 100%; height: 100%');
    draw(Treemap, { label: 'Disk', items: [], empty: 'Nothing' });
    expect(one('figure').textContent).toBe('Nothing');
  });
});

describe('a funnel', () => {
  const props: FunnelProps = {
    label: 'Orders',
    items: [
      { label: 'Visited', value: 1000 },
      { label: 'Cart', value: 250 },
      { label: 'Paid', value: 50 },
    ],
  };
  test('says how many went on, and how many are left of all', () => {
    draw(Funnel, props);
    expect(texts('li')).toEqual([
      'Visited 1,000 100%',
      '25% went onCart 250 25%',
      '20% went onPaid 50 5%',
    ]);
    expect(styles('.najimu-bar').map((style) => style.split(';')[0])).toEqual([
      'width: 100%',
      'width: 25%',
      'width: 5%',
    ]);
  });
  test('no bar is wider than its place, and nothing is no share', () => {
    draw(Funnel, {
      label: 'Orders',
      items: [
        { label: 'A', value: 0 },
        { label: 'B', value: 10 },
      ],
    });
    expect(texts('.najimu-share')).toEqual(['–', '–']);
    expect(styles('.najimu-bar')[0]).toStartWith('width: 0%');
    expect(styles('.najimu-bar')[1]).toStartWith('width: 100%');
  });
});
