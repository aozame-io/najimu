/** Which rows of the timeline of many events are open at first. */
import { afterEach, describe, expect, test } from 'bun:test';

import { flush, setupDom } from '../../../tests/support/dom';
import { all, clear, draw } from '../../../tests/support/stage';
import type { EventSpan, EventTimelineProps, TimelineEvent } from '../src/index';

setupDom();
const ui = await import('../src/index');

afterEach(clear);

const event = (at: string): TimelineEvent => ({ id: at, at, title: `At ${at}` });
const EVENTS = ['2026-12-20', '2026-12-22', '2026-12-23T09:10', '2026-12-23T10:00'].map(event);
/** Draws it, or draws it anew with other props. */
const show = async (props: Partial<EventTimelineProps>): Promise<void> => {
  const full: EventTimelineProps = { label: 'Events', unit: 'day', events: EVENTS, ...props };
  draw(ui.EventTimeline, full);
  await flush();
};
const heads = (): HTMLElement[] => all('button[aria-expanded]');
/** Of each row that can open, from the top. */
const isOpen = (): boolean[] => heads().map((el) => el.getAttribute('aria-expanded') === 'true');
const titles = (): string[] => all('.najimu-title').map((el) => el.textContent.trim());

describe('without `open`', () => {
  test('all rows are closed', async () => {
    await show({});
    expect(isOpen()).toEqual([false, false, false]);
    expect(titles()).toEqual([]);
  });
});

describe('a number', () => {
  test('with `newestFirst`, 1 is the newest row, and its events are there at once', async () => {
    await show({ newestFirst: true, open: 1 });
    expect(isOpen()).toEqual([true, false, false]);
    expect(titles()).toEqual(['At 2026-12-23T10:00', 'At 2026-12-23T09:10']);
    // The button names what it opened
    expect(all('ol ul').map(({ id }) => id)).toEqual([
      heads()[0]?.getAttribute('aria-controls') ?? 'none',
    ]);
  });
  test('without it, 1 is the oldest row', async () => {
    await show({ open: 1 });
    expect(titles()).toEqual(['At 2026-12-20']);
  });
  test('does not count rows in which nothing happened, at the top or between', async () => {
    await show({ newestFirst: true, to: '2026-12-26', open: 1 });
    expect(all('ol > li')[0]?.textContent).toContain('Nothing happened');
    expect(isOpen()).toEqual([true, false, false]);
    clear();
    // The quiet Dec 21 is between the first two
    await show({ open: 2 });
    expect(isOpen()).toEqual([true, true, false]);
  });
  test('does not count a row with a period alone', async () => {
    const periods = [{ id: 'o', label: 'Outage', start: '2026-12-25', end: '2026-12-25' }];
    await show({ newestFirst: true, periods, open: 1 });
    expect(all('ol > li')[0]?.textContent).toContain('Outage');
    expect(titles()).toEqual(['At 2026-12-23T10:00', 'At 2026-12-23T09:10']);
  });
  test.each([
    [0, 0],
    [-1, 0],
    [3, 3],
    [99, 3],
    [Infinity, 3],
  ])('%d opens %d of the three', async (open, count) => {
    await show({ open });
    expect(isOpen().filter(Boolean)).toHaveLength(count);
  });
  test.each(['hour', 'day', 'week'] as const)('opens the newest %s', async (unit) => {
    await show({ unit, newestFirst: true, open: 1 });
    expect(isOpen().indexOf(true)).toBe(0);
    expect(isOpen().filter(Boolean)).toHaveLength(1);
    expect(titles()[0]).toBe('At 2026-12-23T10:00');
  });
  test('without rows shows `empty`', async () => {
    await show({ events: [], open: 1, empty: 'All quiet' });
    expect(document.body.textContent).toBe('All quiet');
  });
});

describe('a function', () => {
  test('is asked for each row with events, and opens those it says', async () => {
    const spans: EventSpan[] = [];
    await show({
      open: (span) => {
        spans.push(span);
        return span.start.startsWith('2026-12-22');
      },
    });
    expect(isOpen()).toEqual([false, true, false]);
    expect(titles()).toEqual(['At 2026-12-22']);
    expect(spans.slice(0, 3)).toEqual([
      { start: '2026-12-20T00:00', end: '2026-12-21T00:00', events: EVENTS.slice(0, 1) },
      { start: '2026-12-22T00:00', end: '2026-12-23T00:00', events: EVENTS.slice(1, 2) },
      { start: '2026-12-23T00:00', end: '2026-12-24T00:00', events: EVENTS.slice(2) },
    ]);
  });
});

describe('after the start', () => {
  test('a press closes an open row and opens it again', async () => {
    await show({ open: 1 });
    heads()[0]?.click();
    await flush();
    expect(isOpen()).toEqual([false, false, false]);
    expect(titles()).toEqual([]);
    heads()[0]?.click();
    await flush();
    expect(isOpen()).toEqual([true, false, false]);
  });
  test('rows stay as the reader left them when it is drawn again, also with another `open`', async () => {
    await show({ newestFirst: true, open: 1 });
    heads()[0]?.click();
    heads()[2]?.click();
    await flush();
    await show({ newestFirst: true, open: 2 });
    expect(isOpen()).toEqual([false, false, true]);
  });
  test('a new row on top starts open, and the one before it stays open', async () => {
    await show({ newestFirst: true, open: 1 });
    await show({ newestFirst: true, open: 1, events: [...EVENTS, event('2026-12-24')] });
    expect(isOpen()).toEqual([true, true, false, false]);
  });
});
