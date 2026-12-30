/** @jsxImportSource #jsx */
import { BoxPlot, type BoxPlotProps } from '@najimu/charts/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';

const ROWS = [
  { label: 'Features', values: [3, 5, 6, 8, 9, 11, 12, 14, 15, 18, 22, 26, 41] },
  { label: 'Fixes', values: [0.5, 0.8, 1, 1.2, 1.5, 2, 2.2, 3, 3.5, 4, 6, 13, 19] },
  { label: 'Dependencies', values: [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 1, 1.1, 1.4, 2, 2.4] },
  { label: 'Documents', values: [1, 2, 2.5, 4, 5, 6, 7.5, 9, 9, 12] },
  { label: 'Designs', values: [17, 24, 33] },
];

/**
 * How the numbers of several kinds are spread, to compare them: the hours until a request was merged, by
 * the kind of the request.
 *
 * - The box holds the middle half of the numbers, and the thick line in it is the median
 * - The thin lines reach the numbers that are at most 1.5 boxes away. Those farther away are points
 * - A kind with fewer than five numbers has no box: each of its numbers is a point
 */
const meta: Meta<BoxPlotProps> = {
  title: 'Data/Charts/BoxPlot',
  id: 'charts-boxplot',
  component: BoxPlot,
  args: {
    label: 'Hours until it was merged',
    xLabel: 'Kind',
    rows: ROWS,
    format: { style: 'unit', unit: 'hour', maximumFractionDigits: 1 },
  },
};
export default meta;

export const Default: StoryObj<BoxPlotProps> = {
  play: inEnglish(async ({ canvas }) => {
    await expect(canvas.getByRole('table', { hidden: true })).toHaveTextContent('Median');
  }),
};

/** Kinds with small numbers can be compared too: the same distance is the same factor. */
export const Logarithmic: StoryObj<BoxPlotProps> = { args: { log: true } };
