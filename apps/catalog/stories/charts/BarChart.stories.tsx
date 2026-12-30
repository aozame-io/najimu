/** @jsxImportSource #jsx */
import { BarChart, type BarChartProps } from '@najimu/charts/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, fn } from '@soroe/soroe/test';

import { ANSWERED, DAYS, MONTHS, QUARTERS } from '../shared/chartData';
import { inEnglish } from '../shared/language';

/**
 * Amounts side by side: one group of bars for each row of `data`.
 *
 * - The numbers show when the pointer is on a group, without any script. They are also in the table
 *   under "Data table", which is what screen readers read
 * - The series take the eight chart colors in order. Their names are in the legend, so color is never
 *   the only sign
 * - It comes from `@najimu/charts`, a package of its own beside `@najimu/ui`
 */
const meta: Meta<BarChartProps> = {
  title: 'Data/Charts/BarChart',
  id: 'charts-barchart',
  component: BarChart,
  args: {
    label: 'Orders by month',
    data: MONTHS,
    x: 'month',
    series: [{ key: 'orders', label: 'Orders' }],
    xLabel: 'Month',
  },
};
export default meta;

export const Default: StoryObj<BarChartProps> = {
  play: inEnglish(async ({ canvas }) => {
    await expect(canvas.getByRole('figure', { name: 'Orders by month' })).toBeVisible();
    // The table has every number, also while it is closed
    const table = canvas.getByRole('table', { hidden: true });
    await expect(table.querySelectorAll('tbody tr')).toHaveLength(6);
    await expect(table.querySelector('tbody td')).toHaveTextContent('420');
  }),
};

/** Two series stand side by side in each group, and the legend says which is which. */
export const Grouped: StoryObj<BarChartProps> = {
  args: {
    label: 'Orders and returns by month',
    series: [
      { key: 'orders', label: 'Orders' },
      { key: 'returns', label: 'Returns' },
    ],
  },
  play: inEnglish(async ({ canvas }) => {
    await expect(canvas.getByRole('list')).toHaveTextContent('OrdersReturns');
  }),
};

/** With `stacked`, the series are parts of one bar: its height is their sum. */
export const Stacked: StoryObj<BarChartProps> = {
  args: {
    label: 'Orders by month and by where they came from',
    stacked: true,
    series: [
      { key: 'online', label: 'Online' },
      { key: 'store', label: 'Store' },
      { key: 'phone', label: 'Phone' },
    ],
  },
};

/** With `stacked="share"` every bar is as high, and its parts are shares of the whole. */
export const Shares: StoryObj<BarChartProps> = {
  args: {
    label: 'Shares of the orders by where they came from',
    stacked: 'share',
    series: [
      { key: 'online', label: 'Online' },
      { key: 'store', label: 'Store' },
      { key: 'phone', label: 'Phone' },
    ],
  },
};

/** A series with `shape: 'line'` is a line over the bars, on the same axis: here the mean of seven days. It is no part of a stack. */
export const LineOver: StoryObj<BarChartProps> = {
  args: {
    label: 'Visits by day',
    data: DAYS.map((row, at) => {
      const week = DAYS.slice(Math.max(0, at - 6), at + 1).flatMap(({ visits }) => visits ?? []);
      return {
        ...row,
        mean: at < 6 ? null : week.reduce((sum, visits) => sum + visits, 0) / week.length,
      };
    }),
    x: 'day',
    xLabel: 'Day',
    format: { maximumFractionDigits: 0 },
    series: [
      { key: 'visits', label: 'Visits' },
      { key: 'mean', label: 'Mean of 7 days', shape: 'line' },
    ],
  },
  play: inEnglish(async ({ canvas }) => {
    await expect(canvas.getByRole('list')).toHaveTextContent('VisitsMean of 7 days');
  }),
};

/** `rowColor` colors single bars, and `rowColors` says what the colors mean: in the legend, on hover and in the table. */
export const Colors: StoryObj<BarChartProps> = {
  args: {
    data: MONTHS.map((row, at) =>
      at === 2 ? { month: row.month, orders: row.orders, color: 2 } : row,
    ),
    series: [
      {
        key: 'orders',
        label: 'Orders',
        rowColor: 'color',
        rowColors: [{ color: 2, label: 'With a sale' }],
      },
    ],
  },
  play: inEnglish(async ({ canvas }) => {
    await expect(canvas.getByRole('list')).toHaveTextContent('OrdersWith a sale');
  }),
};

/** With `onOpen` each place can be pressed. The Tab key stops once, and the arrow keys go on from there. */
export const Pressed: StoryObj<BarChartProps> = {
  args: { onOpen: fn() },
  play: inEnglish(async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}{Enter}');
    await expect(args.onOpen).toHaveBeenLastCalledWith(args.data[1]);
    await userEvent.click(canvas.getByRole('button', { name: /^Mar/u }));
    await expect(args.onOpen).toHaveBeenLastCalledWith(args.data[2]);
  }),
};

/** `marks` draws a line at a number that matters. The axis reaches it, and screen readers get it too. */
export const Goal: StoryObj<BarChartProps> = {
  args: { marks: [{ value: 550, label: 'Goal' }] },
  play: inEnglish(async ({ canvas }) => {
    await expect(canvas.getByText('Goal: 550')).toBeInTheDocument();
  }),
};

/** `note` puts a few words after each number, on hover and in the table: here how many calls a share is of. */
export const Notes: StoryObj<BarChartProps> = {
  args: {
    label: 'Calls answered in time',
    data: ANSWERED,
    x: 'day',
    xLabel: 'Day',
    series: [{ key: 'share', label: 'In time', note: 'calls' }],
    format: { style: 'percent' },
    max: 1,
  },
  play: inEnglish(async ({ canvas }) => {
    const table = canvas.getByRole('table', { hidden: true });
    await expect(table).toHaveTextContent('Thu75% of 4 calls');
  }),
};

/** Numbers below zero go down from the zero line. `format` writes them as money. */
export const BelowZero: StoryObj<BarChartProps> = {
  args: {
    label: 'Profit by quarter',
    data: QUARTERS,
    x: 'quarter',
    xLabel: 'Quarter',
    series: [{ key: 'profit', label: 'Profit', color: 3 }],
    format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 },
  },
  play: inEnglish(async ({ canvas }) => {
    await expect(canvas.getByRole('table', { hidden: true })).toHaveTextContent('-$3,200');
  }),
};

/**
 * With many rows the bars get thin and only some names are written, fewer still in a narrow place.
 * A row without a number has no bar.
 */
export const ManyRows: StoryObj<BarChartProps> = {
  args: {
    label: 'Visits by day',
    data: DAYS,
    x: 'day',
    xLabel: 'Day',
    series: [{ key: 'visits', label: 'Visits' }],
    table: false,
  },
};

/** Long names are written over the edges of their place. The last one ends with the plot. */
export const LongNames: StoryObj<BarChartProps> = {
  args: {
    label: 'Merged by day',
    data: Array.from({ length: 13 }, (_, at) => ({
      day: `June ${at + 1}, 2026`,
      merged: (at % 7) + 3,
    })),
    x: 'day',
    xLabel: 'Day',
    series: [{ key: 'merged', label: 'Merged' }],
  },
};

/**
 * While the numbers are on their way, `loading` says so where the plot will be, as high as it.
 * Rows that are already there stay, and the words are below them.
 */
export const Loading: StoryObj<BarChartProps> = {
  args: { data: [], loading: 'Loading the orders' },
  play: inEnglish(async ({ canvas }) => {
    const chart = canvas.getByRole('figure', { name: 'Orders by month' });
    await expect(chart).toHaveAttribute('aria-busy', 'true');
    await expect(canvas.getByRole('status')).toHaveTextContent('Loading the orders');
  }),
};

/** `error` says what did not come, and `onRetry` adds the button that tries again. */
export const Failure: StoryObj<BarChartProps> = {
  args: { data: [], error: 'The orders could not be loaded.', onRetry: fn() },
  play: inEnglish(async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Try again' }));
    await expect(args.onRetry).toHaveBeenCalledOnce();
  }),
};
