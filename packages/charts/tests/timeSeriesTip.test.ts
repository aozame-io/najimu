/** What a time series chart shows beside the pointer besides its numbers, and how it goes away. */
import { afterEach, beforeEach, describe, expect, spyOn, test } from 'bun:test';

import { h } from 'preact';

import { setupDom, waitFor } from '../../../tests/support/dom';
import { all, clear, draw, one } from '../../../tests/support/stage';
import type { TimeSeriesChartProps } from '../src/index';

setupDom();
const { TimeSeriesChart } = await import('../src/index');

const base: TimeSeriesChartProps = {
  label: 'Latency',
  data: Array.from({ length: 5 }, (_, at) => ({ at: `2026-12-22T09:0${String(at)}`, p50: at })),
  x: 'at',
  series: [{ key: 'p50', label: 'p50' }],
  locale: 'en-GB',
};
const point = (type: string, x: number): void => {
  one('[role="slider"]').dispatchEvent(
    new PointerEvent(type, { bubbles: true, clientX: x, clientY: 50, pointerType: 'mouse' }),
  );
};
beforeEach(() => {
  spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(0, 0, 400, 200),
  );
});
afterEach(clear);

describe('beside the pointer', () => {
  test('says what happened near that time, and nothing of what was further away', async () => {
    draw<TimeSeriesChartProps>(TimeSeriesChart, {
      ...base,
      events: [
        { at: '2026-12-22T09:01', label: 'Release 4.2', color: 3 },
        { at: '2026-12-22T09:02', to: '2026-12-22T09:03', label: 'Outage' },
      ],
    });
    await waitFor(() => all('[role="slider"]').length === 1);
    point('pointermove', 100);
    await waitFor(() => all('.najimu-tip').length === 1);
    expect(one('.najimu-tip').textContent).toContain('Release 4.2');
    expect(one('.najimu-tip').textContent).not.toContain('Outage');
    expect(all('.najimu-tip .najimu-flag').map((el) => el.getAttribute('style'))).toEqual([
      '--mark: var(--najimu-chart-3);',
    ]);
    // It lasted until then
    point('pointermove', 300);
    await waitFor(() => one('.najimu-tip').textContent.includes('Outage'));
    expect(one('.najimu-tip').textContent).not.toContain('Release 4.2');
  });
  test('Escape puts the numbers away without the focus, in all charts of the group', async () => {
    const Pair = () => ['a', 'b'].map((key) => h(TimeSeriesChart, { ...base, group: 'esc', key }));
    draw(Pair as never, {});
    await waitFor(() => all('[role="slider"]').length === 2);
    point('pointermove', 100);
    await waitFor(() => all('.najimu-now').length === 2);
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
    expect(all('.najimu-tip')).toHaveLength(1);
    await waitFor(() => {
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      return all('.najimu-now').length === 0;
    });
    expect(all('.najimu-tip')).toHaveLength(0);
  });
});
