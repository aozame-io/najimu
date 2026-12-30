/** What happened at a row of a bar or line chart: the lines, and where the names go. */
import { afterEach, describe, expect, mock, test } from 'bun:test';

import { setupDom } from '../../../tests/support/dom';
import { all, clear, draw, one } from '../../../tests/support/stage';

setupDom();
const charts = await import('../src/index');

afterEach(clear);

const texts = (selector: string): string[] => all(selector).map((el) => el.textContent.trim());
const styles = (selector: string): (string | null)[] =>
  all(selector).map((el) => el.getAttribute('style'));
const data = Array.from({ length: 10 }, (_, at) => ({ day: at + 1, orders: at + 4 }));
const chart = {
  label: 'Orders by day',
  data,
  x: 'day',
  series: [{ key: 'orders', label: 'Orders' }],
};

(['BarChart', 'LineChart'] as const).forEach((name) => {
  const show = (props: Partial<Parameters<typeof charts.BarChart>[0]>): void => {
    draw(charts[name], { ...chart, ...props });
  };

  describe(`what happened, in a ${name}`, () => {
    test('is a line in the middle of its row, with its name above the plot', () => {
      show({ events: [{ at: 3, label: 'New tool', color: 8 }] });
      expect(styles('.najimu-event')).toEqual(['left: 25%; --mark: var(--najimu-chart-8);']);
      expect(texts('.najimu-event-names')).toEqual(['New tool']);
      expect(one('.najimu-events').getAttribute('aria-hidden')).toBe('true');
      expect(all('.has-events')).toHaveLength(1);
    });

    test('is with the numbers on hover, in the table, and read before it', () => {
      show({ events: [{ at: '3', label: 'New tool' }] });
      expect(texts('.najimu-column .najimu-tip')[2]).toBe('3New toolOrders6');
      expect(all('.najimu-tip .najimu-flag')).toHaveLength(1);
      expect(texts('tbody th').slice(1, 4)).toEqual(['2', '3 New tool', '4']);
      expect(texts('figure > .najimu-hidden')).toEqual(['3: New tool']);
    });

    test('changes nothing where there is none, or its row is not there', () => {
      show({});
      const without = document.body.innerHTML;
      show({ events: [{ at: 11, label: 'Later' }] });
      expect(document.body.innerHTML).toBe(without);
      expect(all('.has-events')).toEqual([]);
    });
  });
});

describe('the names of what happened', () => {
  const show = (...events: [at: number, label: string][]): void => {
    draw(charts.LineChart, {
      ...chart,
      events: events.map(([at, label]) => ({ at, label })),
    });
  };

  test('go to the side with more room', () => {
    show([2, 'Early'], [9, 'Late']);
    // Towards each other: they share the room between the lines
    expect(styles('.najimu-event-names')).toEqual(['left: 15%; width: 70%;']);
    expect(all('.najimu-are-two')).toHaveLength(1);
    expect(texts('.najimu-event-names > .is-end')).toEqual(['Late']);
    show([5, 'One'], [6, 'Two']);
    // Away from each other
    expect(styles('.najimu-event-names')).toEqual([
      'left: 0%; width: 45%;',
      'left: 55%; width: 45%;',
    ]);
    expect(texts('.najimu-event-names > .is-end')).toEqual(['One']);
  });

  test('are one text for two at the same row, each with its own line on hover', () => {
    show([4, 'New tool'], [4, 'New price']);
    expect(all('.najimu-event')).toHaveLength(1);
    expect(texts('.najimu-event-names')).toEqual(['New tool, New price']);
    expect(all('.najimu-tip .najimu-flag')).toHaveLength(2);
    expect(texts('tbody th')[3]).toBe('4 New tool, New price');
  });

  test('are in the name of a place that can be pressed', () => {
    draw(charts.BarChart, {
      ...chart,
      onOpen: mock(),
      events: [{ at: 1, label: 'New tool' }],
    });
    expect(all('.najimu-press')[0]?.getAttribute('aria-label')).toBe('1, New tool, Orders 4');
  });
});
