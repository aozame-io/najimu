/** The charts of what is watched: gauge, state timeline and host map. */
import { afterEach, describe, expect, test } from 'bun:test';

import { setupDom } from '../../../tests/support/dom';
import { all, clear, draw, one } from '../../../tests/support/stage';
import type { ChartLevel, GaugeProps, HostMapProps, StateTimelineProps } from '../src/index';
import { levelOf } from '../src/shared/levels';
import { shareOfState, spansOf } from '../src/time/stateSpans';

setupDom();
const { Gauge, HostMap, StateTimeline } = await import('../src/index');

afterEach(clear);

const texts = (selector: string): string[] => all(selector).map((el) => el.textContent);
const styles = (selector: string): string[] =>
  all(selector).map((el) => el.getAttribute('style') ?? '');
const LEVELS: ChartLevel[] = [
  { from: 90, label: 'Too high', tone: 'danger' },
  { from: 0, label: 'Fine', tone: 'success' },
  { from: 70, label: 'High', tone: 'warning' },
];

test('the level of a number is the last that it reaches', () => {
  const levels = LEVELS.toSorted((a, b) => a.from - b.from);
  expect([-1, 0, 69.9, 70, 90, 500].map((value) => levelOf(levels, value)?.label)).toEqual([
    undefined,
    'Fine',
    'Fine',
    'High',
    'Too high',
    'Too high',
  ]);
});

describe('a gauge', () => {
  const show = (props: Partial<GaugeProps>): void =>
    draw<GaugeProps>(Gauge, { label: 'Processor', value: 75, max: 100, ...props });
  test('is a meter that says the number and its level', () => {
    show({ levels: LEVELS });
    const meter = one('[role="meter"]');
    expect(meter.getAttribute('aria-label')).toBe('Processor');
    expect(meter.getAttribute('aria-valuenow')).toBe('75');
    expect(meter.getAttribute('aria-valuetext')).toBe('75, High');
    expect(styles('.najimu-arc')).toEqual([
      'stroke-dasharray: 75 200; --mark: var(--najimu-warning);',
    ]);
    expect(styles('.najimu-level').map((style) => style.split(';')[0])).toEqual([
      'stroke-dasharray: 69.4 200',
      'stroke-dasharray: 19.4 200',
      'stroke-dasharray: 9.4 200',
    ]);
    expect(texts('.najimu-ends span')).toEqual(['0', '100']);
  });
  test('stays in its arc, and says a number outside as it is', () => {
    show({ value: 130, format: { style: 'unit', unit: 'percent' } });
    expect(styles('.najimu-arc')[0]).toStartWith('stroke-dasharray: 100 200');
    expect(one('[role="meter"]').getAttribute('aria-valuenow')).toBe('100');
    expect(one('.najimu-value').textContent).toBe('130%');
    show({ value: -5 });
    expect(all('.najimu-arc')).toHaveLength(0);
  });
  test('without a number has a dash and an empty arc', () => {
    show({ value: null, levels: LEVELS });
    expect(one('.najimu-value').textContent).toBe('–');
    expect(all('.najimu-arc')).toHaveLength(0);
    show({ max: 0 });
    expect(all('.najimu-arc')).toHaveLength(0);
  });
});

describe('spans of states', () => {
  const at = (minute: number): number => Date.UTC(2026, 11, 22, 9, minute);
  const time = (minute: number): string => new Date(at(minute)).toISOString().slice(0, 16);
  const period = { min: at(0), max: at(10), ticks: [] };
  test('go on to the next, and to the end of the period', () => {
    expect(
      spansOf(
        [
          { from: time(6), state: 'up' },
          { from: time(-5), state: 'up' },
          { from: time(4), state: 'down' },
        ],
        period,
      ),
    ).toEqual([
      { from: at(0), to: at(4), state: 'up' },
      { from: at(4), to: at(6), state: 'down' },
      { from: at(6), to: at(10), state: 'up' },
    ]);
  });
  test('equal ones that follow each other are one, unless there is a gap', () => {
    const checks = [0, 1, 2, 5].map((minute) => ({
      from: time(minute),
      to: time(minute + 1),
      state: 'up',
    }));
    expect(spansOf(checks, period)).toEqual([
      { from: at(0), to: at(3), state: 'up' },
      { from: at(5), to: at(6), state: 'up' },
    ]);
  });
  test('outside of the period there are none, and a share is of what is known', () => {
    expect(spansOf([{ from: time(20), state: 'up' }], period)).toEqual([]);
    expect(shareOfState([], 'up')).toBeNull();
    const spans = [
      { from: 0, to: 3, state: 'up' },
      { from: 6, to: 7, state: 'down' },
    ];
    expect(shareOfState(spans, 'up')).toBe(0.75);
    expect(shareOfState(spans, 'other')).toBe(0);
  });
});

describe('a state timeline', () => {
  const props: StateTimelineProps = {
    label: 'Services',
    from: '2026-12-22T09:00',
    to: '2026-12-22T10:00',
    states: [
      { key: 'up', label: 'Up', tone: 'success' },
      { key: 'down', label: 'Down', tone: 'danger' },
      { key: 'other', label: 'Other' },
    ],
    rows: [
      {
        label: 'Payments',
        href: '/payments',
        spans: [
          { from: '2026-12-22T09:00', state: 'up' },
          { from: '2026-12-22T09:30', to: '2026-12-22T09:45', state: 'down' },
        ],
      },
      { label: 'Search', spans: [] },
    ],
  };
  test('has a span for each state, and a row for each span in its table', () => {
    draw(StateTimeline, props);
    expect(styles('.najimu-span')).toEqual([
      'left: 0%; width: 50%; --mark: var(--najimu-success);',
      'left: 50%; width: 25%; --mark: var(--najimu-danger);',
    ]);
    expect(texts('thead th')).toEqual(['State', 'From', 'To']);
    expect(all('tbody tr')).toHaveLength(2);
    expect(one('tbody tr:last-child').textContent).toStartWith('PaymentsDown');
    expect(texts('.najimu-legend li')).toEqual(['Up', 'Down', 'Other']);
    expect(one('a').getAttribute('href')).toBe('/payments');
  });
  test('`share` says how much of the known time was in a state', () => {
    draw(StateTimeline, { ...props, share: 'up' });
    expect(texts('.najimu-share')).toEqual(['Up 66.67%', 'Up –']);
  });
  test('a state that is not in the list has its key as its name', () => {
    draw(StateTimeline, {
      ...props,
      rows: [{ label: 'Jobs', spans: [{ from: '2026-12-22T09:00', state: 'odd' }] }],
    });
    expect(one('.najimu-state').textContent).toBe('odd');
  });
});

describe('a host map', () => {
  const props: HostMapProps = {
    label: 'Hosts',
    groups: [
      {
        label: 'Tokyo',
        items: [
          { label: 'web-1', value: 20, href: '/web-1' },
          { label: 'web-2', value: 95 },
          { label: 'web-3', value: null },
        ],
      },
      { label: 'Osaka', items: [{ label: 'web-4', value: 72 }] },
    ],
  };
  test('has a field for each, with its words for everybody', () => {
    draw(HostMap, { ...props, levels: LEVELS });
    expect(texts('ul[aria-label="Tokyo"] li')).toEqual([
      'web-1 20 Fine',
      'web-2 95 Too high',
      'web-3 –',
    ]);
    expect(styles('.najimu-field')).toEqual([
      '--mark: var(--najimu-success);',
      '--mark: var(--najimu-danger);',
      '',
      '--mark: var(--najimu-warning);',
    ]);
    expect(all('.najimu-field.is-gap')).toHaveLength(1);
    expect(one('a').getAttribute('href')).toBe('/web-1');
    expect(texts('.najimu-legend li')).toEqual(['Fine', 'High', 'Too high']);
  });
  test('without levels, goes from light to strong', () => {
    draw(HostMap, props);
    expect(all('.najimu-field').map((el) => /is-\w+/u.exec(el.className)?.[0])).toEqual([
      'is-1',
      'is-5',
      'is-gap',
      'is-4',
    ]);
    expect(one('.najimu-scale').textContent).toBe('2095');
  });
  test('an address that is a script is none', () => {
    draw(HostMap, {
      ...props,
      // oxlint-disable-next-line no-script-url -- what must not get through
      groups: [{ label: 'A', items: [{ label: 'a', value: 1, href: 'javascript:alert(1)' }] }],
    });
    expect(one('a').hasAttribute('href')).toBe(false);
  });
  test('says that there is nothing', () => {
    draw(HostMap, { ...props, groups: [], empty: 'No hosts' });
    expect(one('figure').textContent).toBe('No hosts');
  });
});
