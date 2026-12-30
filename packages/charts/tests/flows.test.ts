/** The charts of flows, calls and prices: Sankey, flame graph, service map and candlestick. */
import { afterEach, describe, expect, test } from 'bun:test';

import { act } from 'preact/test-utils';

import { setupDom } from '../../../tests/support/dom';
import { all, clear, draw, one } from '../../../tests/support/stage';
import { flameOf, frameAt, shadeOf } from '../src/flow/flameLayout';
import { layersOf, orderedLayers } from '../src/flow/layers';
import { sankeyOf } from '../src/flow/sankeyLayout';
import type { CandlestickProps, FlameGraphProps, SankeyProps, ServiceMapProps } from '../src/index';

setupDom();
const { Candlestick, FlameGraph, Sankey, ServiceMap } = await import('../src/index');

afterEach(clear);

const press = (key: string): void => {
  void act(() => {
    document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  });
};
const texts = (selector: string): string[] => all(selector).map((el) => el.textContent);

describe('layers', () => {
  test('put a node after all that lead to it', () => {
    const links = [
      { from: 0, to: 1 },
      { from: 1, to: 2 },
      { from: 0, to: 2 },
    ];
    expect(layersOf(4, links)).toEqual({ layers: [0, 1, 2, 0], backs: new Set() });
  });
  test('go through a circle once, from the node that is reached first', () => {
    const { layers, backs } = layersOf(4, [
      { from: 0, to: 1 },
      { from: 1, to: 2 },
      { from: 2, to: 1 },
      { from: 2, to: 3 },
    ]);
    expect(layers).toEqual([0, 1, 2, 3]);
    expect([...backs]).toEqual([2]);
    // Nothing but a circle, and a node that leads to itself
    expect(
      layersOf(2, [
        { from: 0, to: 1 },
        { from: 1, to: 0 },
        { from: 1, to: 1 },
      ]),
    ).toEqual({
      layers: [0, 1],
      backs: new Set([1, 2]),
    });
  });
  test('are in an order where links need not cross', () => {
    // a → d, b → c: with c above d the two would cross
    expect(
      orderedLayers(
        [0, 0, 1, 1],
        [
          { from: 0, to: 3 },
          { from: 1, to: 2 },
        ],
      ),
    ).toEqual([
      [0, 1],
      [3, 2],
    ]);
  });
});

describe('a Sankey chart', () => {
  const flows = [
    { from: 'Search', to: 'Product', value: 60 },
    { from: 'Ads', to: 'Product', value: 40 },
    { from: 'Product', to: 'Cart', value: 30 },
    { from: 'Product', to: 'Left', value: 70 },
  ];
  test('every node is as high as what goes through it, and nothing is outside', () => {
    const { nodes, layers } = sankeyOf(flows, 6);
    expect(layers).toBe(3);
    const heights = new Map(nodes.map(({ label, height }) => [label, height]));
    expect(heights.get('Product')).toBeCloseTo(94);
    expect(heights.get('Search')).toBeCloseTo(56.4);
    nodes.forEach(({ top, height }) => {
      expect(top).toBeGreaterThanOrEqual(-0.001);
      expect(top + height).toBeLessThanOrEqual(100.001);
    });
  });
  test('the flows of a node fill it without a gap', () => {
    const { flows: places, nodes } = sankeyOf(flows, 6);
    const product = nodes.find(({ label }) => label === 'Product');
    const ins = places
      .filter(({ to }) => to === product)
      .toSorted((a, b) => a.end - b.end)
      .map(({ end, height }) => [end, end + height]);
    expect(ins[0]?.[0]).toBeCloseTo(product?.top ?? -1);
    expect(ins[1]?.[0]).toBeCloseTo(ins[0]?.[1] ?? -1);
  });
  test('a hundred nodes still have room', () => {
    const many = Array.from({ length: 100 }, (_, at) => ({ from: 'All', to: `n${at}`, value: 1 }));
    const { nodes } = sankeyOf(many, 6);
    expect(nodes.every(({ height }) => height > 0.4)).toBe(true);
  });
  test('says each flow, with its share', () => {
    draw(Sankey, { label: 'Visits', flows, height: 300 } satisfies SankeyProps);
    expect(texts('ul[aria-label="Visits"] li')[0]).toBe('Search → Product 60 · 100%');
    expect(texts('ul[aria-label="Visits"] li')[2]).toBe('Product → Cart 30 · 30%');
    expect(all('path')).toHaveLength(4);
  });
  test('a flow that leads back is an error that names it', () => {
    expect(() => sankeyOf([...flows, { from: 'Cart', to: 'Product', value: 1 }], 6)).toThrow(
      '"Cart" to "Product" leads back',
    );
  });
  test('without flows says so', () => {
    draw(Sankey, { label: 'Visits', flows: [], empty: 'No visits' } satisfies SankeyProps);
    expect(one('figure').textContent).toBe('No visits');
  });
});

describe('a flame graph', () => {
  const root = {
    label: 'request',
    value: 100,
    children: [
      { label: 'auth', value: 20 },
      {
        label: 'query',
        value: 70,
        children: [
          { label: 'connect', value: 10 },
          { label: 'read rows', value: 50 },
        ],
      },
    ],
  };
  const props = { label: 'A request', root } satisfies FlameGraphProps;
  const frames = (): string[] => texts('[role="treeitem"]');
  const at = (name: string): HTMLElement =>
    all('[role="treeitem"]').find((el) => el.textContent === name) ?? one('nothing');

  test('puts what was called below, as wide as its share', () => {
    const places = flameOf(root);
    expect(places.map(({ frame, left, width }) => [frame.label, left, width])).toEqual([
      ['request', 0, 100],
      ['auth', 0, 20],
      ['query', 20, 70],
      ['connect', 20, 10],
      ['read rows', 30, 50],
    ]);
    expect(places.map(({ own }) => own)).toEqual([10, 20, 10, 10, 50]);
  });
  test('zoomed in, a frame and those above it are as wide as all', () => {
    const places = flameOf(root, '0.1');
    expect(places.map(({ frame }) => frame.label)).toEqual([
      'request',
      'query',
      'connect',
      'read rows',
    ]);
    expect(places.map(({ width }) => Math.round(width))).toEqual([100, 100, 14, 71]);
    expect(frameAt(root, '0.1.1')?.label).toBe('read rows');
    expect(frameAt(root, '0.7')).toBeUndefined();
  });
  test('children with more than their parent stay within it, and tiny ones are left out', () => {
    const wrong = {
      label: 'a',
      value: 10,
      children: [
        { label: 'b', value: 30 },
        { label: 'c', value: 10 },
      ],
    };
    expect(flameOf(wrong).map(({ width }) => width)).toEqual([100, 75, 25]);
    const tiny = { label: 'a', value: 10_000, children: [{ label: 'b', value: 1 }] };
    expect(flameOf(tiny)).toHaveLength(1);
  });
  test('the same name has the same shade', () => {
    expect(shadeOf('query')).toBe(shadeOf('query'));
    expect(['a', 'b', 'c', 'd'].map(shadeOf).every((shade) => [1, 2, 3].includes(shade))).toBe(
      true,
    );
  });
  test('is a tree with one stop, that says its numbers', () => {
    draw(FlameGraph, props);
    expect(at('query').getAttribute('aria-label')).toBe('query, 70, 70%');
    expect(at('query').getAttribute('aria-level')).toBe('2');
    expect(all('[tabindex="0"]')).toHaveLength(1);
  });
  test('the arrows go through it, Enter zooms in and Escape goes back', () => {
    draw(FlameGraph, props);
    at('request').focus();
    press('ArrowDown');
    expect(document.activeElement).toBe(at('auth'));
    press('ArrowRight');
    expect(document.activeElement).toBe(at('query'));
    press('Enter');
    expect(frames()).toEqual(['request', 'query', 'connect', 'read rows']);
    expect(document.activeElement).toBe(at('query'));
    press('Escape');
    expect(frames()).toHaveLength(5);
    press('ArrowUp');
    expect(document.activeElement).toBe(at('request'));
  });
  test('other numbers without the zoomed frame show all', () => {
    draw(FlameGraph, props);
    void act(() => {
      at('read rows').click();
    });
    draw(FlameGraph, { ...props, root: { label: 'other', value: 1 } });
    expect(frames()).toEqual(['other']);
  });
});

describe('a service map', () => {
  const props = {
    label: 'Services',
    nodes: [
      { key: 'web', label: 'Web', note: '120 a minute' },
      { key: 'pay', label: 'Payments', tone: 'danger', note: '4% failed', href: '/pay' },
      { key: 'db', label: 'Database' },
    ],
    links: [
      { from: 'web', to: 'pay', note: '4%', tone: 'danger' },
      { from: 'pay', to: 'db' },
      { from: 'web', to: 'gone' },
    ],
  } satisfies ServiceMapProps;
  test('says each node with what it calls', () => {
    draw(ServiceMap, props);
    expect(texts('li')).toEqual([
      'Web 120 a minute Calls Payments 4%',
      'Payments 4% failed Calls Database',
      'Database',
    ]);
    expect(one('a').getAttribute('href')).toBe('/pay');
  });
  test('draws the links between nodes that are there', () => {
    draw(ServiceMap, props);
    expect(all('svg > path')).toHaveLength(2);
    draw(ServiceMap, { ...props, links: [...props.links, { from: 'db', to: 'web' }] });
    expect(all('svg > path')).toHaveLength(3);
  });
  test('a node that calls itself, and none at all', () => {
    draw(ServiceMap, { ...props, links: [{ from: 'web', to: 'web' }] });
    expect(all('svg > path')).toHaveLength(0);
    draw(ServiceMap, { label: 'Services', nodes: [], links: [], empty: 'None' });
    expect(one('figure').textContent).toBe('None');
  });
});

describe('a candlestick chart', () => {
  const props = {
    label: 'Price',
    data: [
      { label: 'Mon', open: 100, high: 112, low: 98, close: 110 },
      { label: 'Tue', open: 110, high: 111, low: 101, close: 103 },
      { label: 'Wed', open: Number.NaN, high: 111, low: 101, close: 103 },
    ],
  } satisfies CandlestickProps;
  test('has a body for each, hollow when it rose, and none with a number missing', () => {
    draw(Candlestick, props);
    const bodies = all('[class*="body"]').filter((el) => el.localName === 'span');
    expect(bodies.map((el) => el.className.includes('is-rising'))).toEqual([true, false]);
    // The axis is from 95 to 115
    expect(bodies[0]?.getAttribute('style')).toContain('height: 50%');
  });
  test('has all four numbers in its table', () => {
    draw(Candlestick, props);
    expect(texts('thead th')).toEqual(['Open', 'High', 'Low', 'Close']);
    expect(texts('tbody tr:first-child td')).toEqual(['100', '112', '98', '110']);
  });
});
