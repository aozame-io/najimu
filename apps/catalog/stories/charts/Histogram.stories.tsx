/** @jsxImportSource #jsx */
import { Histogram, type HistogramProps } from '@najimu/charts/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';
import { TIMES } from '../shared/monitorData';

/**
 * How often numbers of each size come: response times, sizes of orders. An average hides that most are
 * fast and a few very slow, and here it is seen.
 *
 * - `values` are all the numbers, and the chart counts them. `bins` are numbers that are counted already
 * - `percentiles` draws lines: 95% of all are not above p95
 */
const meta: Meta<HistogramProps> = {
  title: 'Data/Charts/Histogram',
  id: 'charts-histogram',
  component: Histogram,
  args: {
    label: 'Response time',
    values: TIMES,
    percentiles: [0.5, 0.95],
    format: { style: 'unit', unit: 'millisecond', maximumFractionDigits: 0 },
    countLabel: 'Requests',
    xLabel: 'Response time',
  },
};
export default meta;

export const Default: StoryObj<HistogramProps> = {
  play: inEnglish(async ({ canvas }) => {
    await expect(canvas.getByRole('table', { hidden: true })).toHaveTextContent('Requests');
  }),
};

/** Numbers that a server has counted already. The bins need not be of the same size. */
export const Counted: StoryObj<HistogramProps> = {
  render: () => (
    <Histogram
      label="Response time"
      bins={[
        { from: 0, to: 10, count: 120 },
        { from: 10, to: 25, count: 480 },
        { from: 25, to: 50, count: 910 },
        { from: 50, to: 100, count: 640 },
        { from: 100, to: 250, count: 210 },
        { from: 250, to: 500, count: 75 },
        { from: 500, to: 1000, count: 12 },
      ]}
      percentiles={[0.5, 0.99]}
      format={{ style: 'unit', unit: 'millisecond', maximumFractionDigits: 0 }}
      countLabel="Requests"
      color={3}
    />
  ),
};
