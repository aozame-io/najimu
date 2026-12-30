/** @jsxImportSource #jsx */
import { Waterfall, type WaterfallProps } from '@najimu/charts/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';

/**
 * How one number became another: what was added and what was taken away since last week.
 *
 * - Each bar begins where the one before ended, and the last one is what all of them come to
 * - A plus or a minus stands at every change, so the color is not the only sign
 */
const meta: Meta<WaterfallProps> = {
  title: 'Data/Charts/Waterfall',
  id: 'charts-waterfall',
  component: Waterfall,
  args: {
    label: 'Lines of code',
    start: { label: 'Last week', value: 1200 },
    changes: [
      { label: 'Features', value: 820 },
      { label: 'Tests', value: 460 },
      { label: 'Removed code', value: -690 },
      { label: 'Documents', value: 140 },
    ],
    end: 'This week',
  },
};
export default meta;

export const Default: StoryObj<WaterfallProps> = {
  play: inEnglish(async ({ canvas }) => {
    await expect(canvas.getAllByRole('listitem').at(-1)).toHaveTextContent('1,930');
  }),
};

/** Next to a large number, the bars do not start at zero: the first and the last fade out where they are cut off. */
export const SmallChanges: StoryObj<WaterfallProps> = {
  args: {
    label: 'Size of the files',
    start: { label: 'Last week', value: 182.4 },
    changes: [
      { label: 'packages/charts', value: 6.2 },
      { label: 'packages/ui', value: 3.1 },
      { label: 'packages/core', value: -2.8 },
      { label: 'packages/icons', value: -5.5 },
      { label: 'Others', value: 0.6 },
    ],
    format: { style: 'unit', unit: 'kilobyte', maximumFractionDigits: 1 },
  },
};
