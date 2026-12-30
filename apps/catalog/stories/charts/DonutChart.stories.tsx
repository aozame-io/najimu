/** @jsxImportSource #jsx */
import { DonutChart, type DonutChartProps } from '@najimu/charts/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, fn } from '@soroe/soroe/test';

import { SOURCES } from '../shared/chartData';
import { inEnglish } from '../shared/language';

/**
 * The parts of a whole as a ring, with the number and the share of each part beside it.
 *
 * - For up to about six parts whose sum means something. Put small ones together as "Other"
 * - To compare many things, take `BarList`: lengths are easier to compare than angles
 * - The list beside the ring has every number, so nothing has to be pointed at. It is also what
 *   screen readers read
 */
const meta: Meta<DonutChartProps> = {
  title: 'Data/Charts/DonutChart',
  id: 'charts-donutchart',
  parameters: { place: 504 },
  component: DonutChart,
  args: { label: 'Orders by where they came from', items: SOURCES, totalLabel: 'orders' },
};
export default meta;

export const Default: StoryObj<DonutChartProps> = {
  play: inEnglish(async ({ canvas }) => {
    const parts = canvas.getAllByRole('listitem').map((el) => el.textContent);
    await expect(parts).toEqual(['Online 430 72.9%', 'Store 140 23.7%', 'Phone 20 3.4%']);
  }),
};

/** `total` says something else in the middle, and `color` picks the colors: here how far a goal is. */
export const Reached: StoryObj<DonutChartProps> = {
  args: {
    label: 'Goal of the month',
    total: '64%',
    totalLabel: 'of the goal',
    items: [
      { label: 'Sold', value: 320, color: 3 },
      { label: 'Left', value: 180, color: 'var(--najimu-border)' },
    ],
  },
};

/** With `onOpen` a part and its name can be pressed. */
export const Pressed: StoryObj<DonutChartProps> = {
  args: { onOpen: fn() },
  play: inEnglish(async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^Store/u }));
    await expect(args.onOpen).toHaveBeenCalledWith(args.items[1]);
  }),
};

/** While the numbers are on their way, `loading` says so where the ring will be, as high as it. */
export const Loading: StoryObj<DonutChartProps> = {
  args: { items: [], loading: 'Loading the orders' },
  play: inEnglish(async ({ canvas }) => {
    await expect(canvas.getByRole('figure')).toHaveAttribute('aria-busy', 'true');
    await expect(canvas.getByRole('status')).toHaveTextContent('Loading the orders');
  }),
};
