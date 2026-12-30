/** @jsxImportSource #jsx */
import { Candlestick, type CandlestickProps } from '@najimu/charts/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import { PRICES } from '../shared/flowData';
import { inEnglish } from '../shared/language';

/**
 * Where a number started, ended and went to in each span of time: prices, or the length of a queue.
 *
 * - The body goes from the first number to the last, and the line from the lowest to the highest
 * - A body is hollow when the number rose, so that the color does not say it alone
 * - The value axis does not start at zero, as small changes are what matters here
 */
const meta: Meta<CandlestickProps> = {
  title: 'Data/Charts/Candlestick',
  id: 'charts-candlestick',
  component: Candlestick,
  args: { label: 'Price of the share', data: PRICES, xLabel: 'Day' },
};
export default meta;

export const Default: StoryObj<CandlestickProps> = {
  play: inEnglish(async ({ canvas }) => {
    await expect(canvas.getByRole('table', { hidden: true })).toHaveTextContent('Close');
  }),
};

/** Red for what rises and blue for what falls, as in Japan, with a line at the price that was paid. */
export const Colors: StoryObj<CandlestickProps> = {
  args: { rising: 8, falling: 7, marks: [{ value: 1500, label: 'Paid' }] },
};
