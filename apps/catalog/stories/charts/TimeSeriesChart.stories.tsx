/** @jsxImportSource #jsx */
import { TimeSeriesChart, type TimeSeriesChartProps, type TimeSpan } from '@najimu/charts/preact';
import { Button, Stack } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, fn, userEvent, waitFor } from '@soroe/soroe/test';

import { useState } from '#jsx';

import { inEnglish } from '../shared/language';
import { HOSTS, manyRows, MINUTES } from '../shared/timeData';

const MS = { style: 'unit', unit: 'millisecond' } as const;
const LATENCY = [
  { key: 'p50', label: 'p50' },
  { key: 'p95', label: 'p95' },
  { key: 'p99', label: 'p99' },
];

/**
 * Numbers over time, as they are watched: the plot is a period, and the rows are at any time in it.
 *
 * - The pointer shows the numbers of a time, and the arrow keys do the same. Escape puts them away
 * - A press on a name in the legend hides the series, and the value axis follows
 * - A gap in a line is a time when nothing was measured
 */
const meta: Meta<TimeSeriesChartProps> = {
  title: 'Data/Charts/TimeSeriesChart',
  id: 'charts-timeserieschart',
  component: TimeSeriesChart,
  args: {
    label: 'Response time',
    data: MINUTES,
    x: 'at',
    series: LATENCY,
    format: MS,
  },
};
export default meta;

export const Default: StoryObj<TimeSeriesChartProps> = {
  play: inEnglish(async ({ args, canvas, step }) => {
    const slider = await canvas.findByRole('slider', { name: args.label });
    await step('The arrow keys go along the times', async () => {
      slider.focus();
      await userEvent.keyboard('{Home}');
      await waitFor(() => expect(slider).toHaveAttribute('aria-valuenow', '1'));
      await userEvent.keyboard('{ArrowRight}');
      await waitFor(() => expect(slider).toHaveAttribute('aria-valuenow', '2'));
      await userEvent.keyboard('{Escape}');
    });
    await step('A press on a name hides the series', async () => {
      const name = canvas.getByRole('button', { name: 'p99' });
      await userEvent.click(name);
      await expect(name).toHaveAttribute('aria-pressed', 'false');
      await userEvent.click(name);
      await expect(name).toHaveAttribute('aria-pressed', 'true');
    });
  }),
};

/** A line at the number that sets off the alert, the release before it, and the time until all was well. */
export const Incident: StoryObj<TimeSeriesChartProps> = {
  args: {
    marks: [{ value: 400, label: 'Alert', color: 8 }],
    events: [
      { at: '2026-12-22T10:36', label: 'Release 4.2' },
      { at: '2026-12-22T10:42', to: '2026-12-22T11:10', label: 'Slow answers', color: 8 },
    ],
    stats: ['last', 'mean', 'max'],
  },
};

/** The parts of one sum on top of each other: all requests, by how they ended. */
export const Stacked: StoryObj<TimeSeriesChartProps> = {
  args: {
    label: 'Requests per minute',
    stacked: true,
    format: {},
    series: [
      { key: 'ok', label: 'Answered', color: 3 },
      { key: 'slow', label: 'Slow', color: 4 },
      { key: 'failed', label: 'Failed', color: 8 },
    ],
  },
};

/** A bar for each row, for what is counted per minute. */
export const Bars: StoryObj<TimeSeriesChartProps> = {
  args: {
    label: 'Failed requests per minute',
    shape: 'bar',
    format: {},
    from: '2026-12-22T10:30',
    to: '2026-12-22T11:20',
    series: [{ key: 'failed', label: 'Failed', color: 8 }],
  },
};

/** With `log`, small and large numbers are both seen. */
export const Logarithmic: StoryObj<TimeSeriesChartProps> = {
  args: { log: true },
};

/** A day of twelve hosts with a row every ten seconds: a hundred thousand numbers. No peak is left out. */
export const Many: StoryObj<TimeSeriesChartProps> = {
  args: {
    label: 'Processor in use',
    data: manyRows(),
    series: HOSTS.map((host) => ({ key: host, label: host })),
    format: { style: 'percent' },
    max: 1,
  },
};

function Pair({ onZoom }: Pick<TimeSeriesChartProps, 'onZoom'>) {
  const [span, setSpan] = useState<TimeSpan | undefined>(undefined);
  const zoom = (next: TimeSpan): void => {
    setSpan(next);
    onZoom?.(next);
  };
  const shared = { data: MINUTES, x: 'at', group: 'service', onZoom: zoom, table: false, ...span };
  return (
    <Stack>
      <div>
        <Button disabled={span === undefined} onClick={() => setSpan(undefined)}>
          Show all
        </Button>
      </div>
      <TimeSeriesChart
        {...shared}
        label="Response time"
        series={LATENCY}
        format={MS}
        height={140}
      />
      <TimeSeriesChart
        {...shared}
        label="Failed requests per minute"
        series={[{ key: 'failed', label: 'Failed', color: 8 }]}
        shape="area"
        height={140}
      />
    </Stack>
  );
}

/**
 * Two charts of one `group`: the time under the pointer shows in both. A drag over one marks a part, and
 * the app gives it back to both as `from` and `to`. With the keyboard, Shift and the arrows mark, and Enter zooms.
 */
export const Together: StoryObj<TimeSeriesChartProps> = {
  args: { onZoom: fn() },
  render: ({ onZoom }) => <Pair {...(onZoom === undefined ? {} : { onZoom })} />,
  play: inEnglish(async ({ args, canvas }) => {
    const slider = await canvas.findByRole('slider', { name: 'Response time' });
    slider.focus();
    await userEvent.keyboard('{Home}');
    await waitFor(() => expect(slider).toHaveAttribute('aria-valuenow', '1'));
    await userEvent.keyboard('{Shift>}{PageUp}{/Shift}');
    await waitFor(() => expect(slider.getAttribute('aria-valuetext')).toContain('Enter'));
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(args.onZoom).toHaveBeenCalledWith({
        from: '2026-12-22T09:00:00',
        to: '2026-12-22T09:18:00',
      }),
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Show all' }));
  }),
};
