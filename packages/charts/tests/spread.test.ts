/** The charts of how numbers are spread and what changed them: box plot and waterfall. */
import { afterEach, describe, expect, test } from 'bun:test';

import { setupDom } from '../../../tests/support/dom';
import { all, clear, draw, one } from '../../../tests/support/stage';
import type { BoxPlotProps, WaterfallProps } from '../src/index';
import { spreadOf } from '../src/spread/spread';

setupDom();
const { BoxPlot, Waterfall } = await import('../src/index');

afterEach(clear);

const texts = (selector: string): string[] => all(selector).map((el) => el.textContent.trim());
const styles = (selector: string): string[] =>
  all(selector).map((el) => el.getAttribute('style') ?? '');

describe('how numbers are spread', () => {
  test('has the quarters, the ends of the lines and what is far away', () => {
    expect(spreadOf([9, 1, 2, 3, 4, 5, 6, 7, 8, 30])).toEqual({
      count: 10,
      least: 1,
      low: 3.25,
      middle: 5.5,
      high: 7.75,
      most: 30,
      from: 1,
      to: 9,
      far: [30],
    });
  });

  test('leaves out what is no number, and is nothing without any', () => {
    expect(spreadOf([Number.NaN, 4, Infinity])?.count).toBe(1);
    expect(spreadOf([Number.NaN])).toBeNull();
    expect(spreadOf([])).toBeNull();
  });

  test('does not draw a line into the box', () => {
    // The upper quartile is between 1 and 100, and 100 is far away from it
    const spread = spreadOf([0, 0, 0, 1, 100]);
    expect(spread?.to).toBeGreaterThanOrEqual(spread?.high ?? Infinity);
    expect(spread?.far).toEqual([100]);
  });
});

describe('a box plot', () => {
  const props: BoxPlotProps = {
    label: 'Hours',
    xLabel: 'Kind',
    rows: [
      { label: 'Features', values: [9, 1, 2, 3, 4, 5, 6, 7, 8, 30], href: '/features' },
      { label: 'Designs', values: [10, 20] },
      { label: 'None', values: [] },
    ],
  };

  test('says all numbers in its table', () => {
    draw(BoxPlot, props);
    expect(texts('thead th')).toEqual([
      'Kind',
      'Count',
      'Min',
      'Lower quartile',
      'Median',
      'Upper quartile',
      'Max',
      'Outliers',
    ]);
    expect(texts('tbody tr:first-child td')).toEqual(['10', '1', '3.25', '5.5', '7.75', '30', '1']);
    expect(texts('.najimu-value')).toEqual(['Median 5.5', 'Median 15', 'Median –']);
    expect(one('.najimu-row a').getAttribute('href')).toBe('/features');
  });

  test('draws a box where there are enough numbers, and else each as a point', () => {
    draw(BoxPlot, props);
    expect(all('.najimu-box')).toHaveLength(1);
    expect(styles('.najimu-point')).toEqual(['left: 100%;', 'left: 33.3%;', 'left: 66.7%;']);
  });

  test('draws numbers at the same place once', () => {
    draw(BoxPlot, {
      label: 'Hours',
      rows: [{ label: 'A', values: [...Array.from({ length: 100 }, () => 1), 50, 50, 50] }],
    });
    expect(all('.najimu-point')).toHaveLength(1);
    expect(texts('tbody td').at(-1)).toBe('3');
  });

  test('can have a logarithmic axis', () => {
    draw(BoxPlot, {
      label: 'Hours',
      log: true,
      rows: [{ label: 'A', values: [0, 1, 10, 100, 1000] }],
    });
    expect(styles('.najimu-middle')[0]).toContain('33.33');
  });

  test('says that there is nothing', () => {
    draw(BoxPlot, { label: 'Hours', rows: [], empty: 'Nothing yet' });
    expect(one('figure').textContent).toBe('Nothing yet');
  });
});

describe('a waterfall', () => {
  const props: WaterfallProps = {
    label: 'Lines',
    start: { label: 'Before', value: 100 },
    changes: [
      { label: 'A', value: 100 },
      { label: 'B', value: -50, href: '/b' },
    ],
    end: 'After',
  };

  test('is a list that says each change with its sign, and the sum', () => {
    draw(Waterfall, props);
    expect(one('ol').getAttribute('aria-label')).toBe('Lines');
    expect(texts('.najimu-value')).toEqual(['100', '+100', '-50', '150']);
    expect(one('.najimu-step a').getAttribute('href')).toBe('/b');
  });

  test('begins each bar where the one before ended', () => {
    draw(Waterfall, props);
    const places = styles('.najimu-bar').map((style) =>
      /left:\s*([\d.]+)%.*width:\s*([\d.]+)%/u.exec(style)?.slice(1),
    );
    expect(places).toEqual([
      ['0', '50'],
      ['50', '50'],
      ['75', '25'],
      ['0', '75'],
    ]);
    expect(all('.is-cut')).toHaveLength(0);
  });

  test('shows small changes to a large number, and that the ends are cut off', () => {
    draw(Waterfall, { ...props, changes: [{ label: 'A', value: 2 }] });
    expect(all('.is-cut')).toHaveLength(2);
    draw(Waterfall, { ...props, min: 0, changes: [{ label: 'A', value: 2 }] });
    expect(all('.is-cut')).toHaveLength(0);
  });

  test('sums up without the dust of binary fractions, and goes below zero', () => {
    const format = (value: number): string => `${value} KB`;
    draw(Waterfall, {
      label: 'Sizes',
      changes: [
        { label: 'A', value: 0.1 },
        { label: 'B', value: 0.2 },
        { label: 'C', value: -1.3 },
      ],
      end: 'Sum',
      format,
    });
    expect(texts('.najimu-value')).toEqual(['+0.1 KB', '+0.2 KB', '-1.3 KB', '-1 KB']);
  });

  test('says that nothing changed', () => {
    draw(Waterfall, { ...props, changes: [], empty: 'No change' });
    expect(one('.najimu-waterfall').textContent).toBe('No change');
    draw(Waterfall, { ...props, changes: [] });
    expect(texts('.najimu-value')).toEqual(['100', '100']);
  });
});
