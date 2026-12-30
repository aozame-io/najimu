/** @jsxImportSource #jsx */
import { Funnel, type FunnelProps } from '@najimu/charts/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';

/**
 * How many go on from step to step: from the first page to the paid order.
 *
 * - Between two steps stands how many of the one before went on. That is where to look for what goes wrong
 * - On the right are how many got there, and their share of the first step
 */
const meta: Meta<FunnelProps> = {
  title: 'Data/Charts/Funnel',
  id: 'charts-funnel',
  component: Funnel,
  args: {
    label: 'From the visit to the order',
    items: [
      { label: 'Visited the shop', value: 12_480 },
      { label: 'Looked at a product', value: 7310 },
      { label: 'Put it in the cart', value: 1864 },
      { label: 'Began to pay', value: 1120 },
      { label: 'Paid', value: 968 },
    ],
  },
};
export default meta;

export const Default: StoryObj<FunnelProps> = {
  play: inEnglish(async ({ canvas }) => {
    await expect(canvas.getAllByRole('listitem')[2]).toHaveTextContent('25.5% went on');
  }),
};
