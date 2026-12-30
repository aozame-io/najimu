/** What a page that watches a service lists: its logs, its traces, its alerts and its goals. */
import { afterEach, describe, expect, test } from 'bun:test';

import { act } from 'preact/test-utils';

import { setupDom, waitFor } from '../../../tests/support/dom';
import { all, clear, draw, one } from '../../../tests/support/stage';
import type { AlertListProps, LogViewProps, TraceSpan } from '../src/index';
import { budgetLeft } from '../src/watch/goalBudget';
import { traceRows, traceTicks, traceTimes } from '../src/watch/traceRows';

setupDom();
const { AlertList, LogView, ServiceGoal, TraceView } = await import('../src/index');

afterEach(clear);

const texts = (selector: string): string[] => all(selector).map((el) => el.textContent);

describe('the logs', () => {
  const props = {
    label: 'Logs',
    lines: [
      { id: '1', at: '2026-12-21T23:59:58.100', level: 'info', text: 'Server started' },
      {
        id: '2',
        at: '2026-12-22T00:00:03',
        level: 'error',
        text: 'Payment failed',
        fields: { order: 1042, retry: false, card: null },
      },
      { id: '3', at: '2026-12-22T00:00:04', text: 'Payment sent' },
    ],
    locale: 'en',
  } satisfies LogViewProps;
  test('have a time, a level and the text, and the day where it changes', () => {
    draw(LogView, props);
    const lines = texts('li');
    expect(lines[0]).toBe('Dec 21, 202623:59:58.100 info Server started');
    expect(lines[1]).toStartWith('Dec 22, 202600:00:03 error Payment failed');
    expect(lines[2]).toBe('00:00:04 Payment sent');
    draw(LogView, { ...props, lines: props.lines.slice(1) });
    expect(texts('li')[0]).toStartWith('00:00:03');
  });
  test('mark what was searched for', () => {
    draw(LogView, { ...props, highlight: 'payment' });
    expect(texts('mark')).toEqual(['Payment', 'Payment']);
  });
  test('a line with fields can be opened, and looked for by one of them', () => {
    const found: string[][] = [];
    draw(LogView, { ...props, onFind: (...pair: string[]) => found.push(pair) });
    expect(all('details')).toHaveLength(1);
    expect(texts('dt')).toEqual(['order', 'retry', 'card']);
    expect(texts('dd')).toEqual(['1042', 'false', 'null']);
    one('dd button').click();
    expect(found).toEqual([['order', '1042']]);
  });
  test('with `follow` new lines are in sight, until the reader scrolls away and presses to go back', async () => {
    const more = (count: number): LogViewProps => ({
      ...props,
      follow: true,
      lines: Array.from({ length: count }, (_, i) => ({
        id: String(i),
        at: '2026-12-22T00:00:04',
        text: 'Payment sent',
      })),
    });
    draw(LogView, more(3));
    const box = one('[role="region"]');
    let height = 1000;
    Object.defineProperties(box, {
      clientHeight: { configurable: true, value: 100 },
      scrollHeight: { configurable: true, get: () => height },
    });
    const toEnd = (): HTMLElement | undefined =>
      all('button').find((el) => el.textContent === 'To the newest');
    draw(LogView, more(4));
    await waitFor(() => box.scrollTop === 1000);
    box.scrollTop = 200;
    box.dispatchEvent(new Event('scroll'));
    height = 1200;
    draw(LogView, more(5));
    await waitFor(() => toEnd() !== undefined);
    expect(box.scrollTop).toBe(200);
    toEnd()?.click();
    await waitFor(() => toEnd() === undefined);
    expect(box.scrollTop).toBe(1200);
  });
  test('without lines say so, but not while they come', () => {
    draw(LogView, { ...props, lines: [], empty: 'No logs' });
    expect(one('[role="region"]').textContent).toBe('No logs');
    draw(LogView, { ...props, lines: [], empty: 'No logs', loading: true });
    expect(one('[role="region"]').textContent).not.toContain('No logs');
  });
});

describe('a trace', () => {
  const spans: TraceSpan[] = [
    { id: 'b', parent: 'a', name: 'query', service: 'database', start: 150, duration: 40 },
    { id: 'a', name: 'GET /orders', service: 'web', start: 100, duration: 200 },
    { id: 'c', parent: 'a', name: 'login', start: 110, duration: 20, error: 'expired' },
    { id: 'd', parent: 'b', name: 'read', service: 'database', start: 160, duration: 10 },
    { id: 'e', parent: 'gone', name: 'mail', start: 290, duration: 60 },
  ];
  const names = (closed: string[] = []): string[] =>
    traceRows(spans, traceTimes(spans), new Set(closed)).map(
      ({ span, depth }) => `${'-'.repeat(depth)}${span.name}`,
    );
  test('puts parts below what they belong to, in the order they began', () => {
    expect(names()).toEqual(['GET /orders', '-login', '-query', '--read', 'mail']);
    expect(names(['b'])).toEqual(['GET /orders', '-login', '-query', 'mail']);
    expect(names(['a'])).toEqual(['GET /orders', 'mail']);
  });
  test('knows the places in time', () => {
    const times = traceTimes(spans);
    expect(times).toEqual({ start: 100, length: 250 });
    const [first, second] = traceRows(spans, times, new Set());
    expect([first?.left, first?.width]).toEqual([0, 80]);
    expect([second?.left, second?.width]).toEqual([4, 8]);
    expect(traceTimes([])).toEqual({ start: 0, length: 0 });
  });
  test('has round times above it', () => {
    expect(traceTicks(250)).toEqual([0, 100, 200]);
    expect(traceTicks(400)).toEqual([0, 100, 200, 300, 400]);
    expect(traceTicks(1000)).toEqual([0, 500, 1000]);
    expect(traceTicks(0)).toEqual([0]);
  });
  const rows = (): string[] =>
    texts('[role="treeitem"]').map((text) => /^[^,\d]*(?=,| \d)/u.exec(text)?.[0] ?? text);
  const press = (key: string): void => {
    void act(() => {
      document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    });
  };
  test('is a tree that says how long each took, and why it failed', () => {
    draw(TraceView, { label: 'GET /orders', spans, locale: 'en' });
    expect(texts('[role="treeitem"]')).toEqual([
      'GET /orders, web,  200ms, from 0ms',
      'login 20ms, from 10ms, expired',
      'query, database,  40ms, from 50ms',
      'read, database,  10ms, from 60ms',
      'mail 60ms, from 190ms',
    ]);
    expect(all('[tabindex="0"]')).toHaveLength(1);
  });
  test('the arrows open, close and go through it, and Enter selects', () => {
    const seen: string[] = [];
    draw(TraceView, { label: 'GET /orders', spans, locale: 'en', onSelect: (id) => seen.push(id) });
    one('[data-span="a"]').focus();
    press('ArrowRight');
    press('ArrowDown');
    expect(document.activeElement).toBe(one('[data-span="b"]'));
    press('ArrowLeft');
    expect(rows()).toEqual(['GET /orders', 'login', 'query', 'mail']);
    press('ArrowRight');
    expect(rows()).toHaveLength(5);
    press('Enter');
    expect(seen).toEqual(['b']);
    press('ArrowLeft');
    press('ArrowLeft');
    expect(document.activeElement).toBe(one('[data-span="a"]'));
    press('End');
    expect(document.activeElement).toBe(one('[data-span="e"]'));
  });
  test('a press on the triangle closes, and one on the row selects', () => {
    const seen: string[] = [];
    draw(TraceView, { label: 'GET /orders', spans, onSelect: (id) => seen.push(id) });
    void act(() => one('[data-toggle]').click());
    expect(rows()).toEqual(['GET /orders', 'mail']);
    void act(() => one('[data-span="e"]').click());
    expect(seen).toEqual(['e']);
  });
});

describe('the alerts', () => {
  const props = {
    label: 'Alerts',
    items: [
      { id: '1', title: 'Disk is full', state: 'resolved' },
      { id: '2', title: 'Search is slow', state: 'pending' },
      { id: '3', title: 'Payments fail', state: 'firing', href: '/alerts/3', detail: '6.2%' },
      { id: '4', title: 'Mail is late', state: 'firing' },
    ],
  } satisfies AlertListProps;
  test('those that need someone are first, with their state as a word', () => {
    draw(AlertList, props);
    expect(all('ul[aria-label="Alerts"] a, ul[aria-label="Alerts"] li').length).toBe(5);
    const items = texts('ul[aria-label="Alerts"] li');
    expect(items).toEqual([
      'Payments failFiring6.2%',
      'Mail is lateFiring',
      'Search is slowPending',
      'Disk is fullResolved',
    ]);
    expect(texts('ul:not([aria-label]) li')).toEqual(['Firing 2', 'Pending 1', 'Resolved 1']);
  });
  test('without any say that all is well', () => {
    draw(AlertList, { ...props, items: [], empty: 'All is well' });
    expect(document.body.textContent).toContain('All is well');
  });
});

describe('a goal', () => {
  test('knows how much of its budget is left', () => {
    expect(budgetLeft(0.999, 0.9995)).toBe(0.5);
    expect(budgetLeft(0.99, 1)).toBe(1);
    expect(budgetLeft(0.999, 0.998)).toBe(-1);
    // Nothing may go wrong
    expect(budgetLeft(1, 1)).toBe(1);
    expect(budgetLeft(1, 0.999)).toBe(0);
  });
  const draws = (target: number, actual: number | null): string => {
    draw(ServiceGoal, { label: 'Payments', target, actual, period: '30 days', locale: 'en' });
    return one('[role="group"]').textContent;
  };
  test('never rounds up to a goal that was missed', () => {
    expect(draws(0.999, 0.99899)).toContain('99.89%');
    expect(draws(0.999, 0.99899)).toContain('used up');
    expect(draws(0.999, 0.9995)).toBe(
      'Payments99.95%Goal 99.9%, 30 days50% of the error budget left',
    );
    expect(draws(0.999, null)).toContain('–');
  });
});
