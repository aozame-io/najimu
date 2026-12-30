/** @jsxImportSource #jsx */
import { Gauge, type GaugeProps } from '@najimu/charts/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';
import { LEVELS } from '../shared/monitorData';

/**
 * One number between the least and the most it can be, as an arc: a processor in use, a pool of
 * connections.
 *
 * - The thin arc around it are the levels, so that the way to the next one is seen
 * - The word of the level is below the number: the color does not say it alone
 * - For screen readers it is a meter with its number and its level
 */
const meta: Meta<GaugeProps> = {
  title: 'Data/Charts/Gauge',
  id: 'charts-gauge',
  parameters: { place: 'center' },
  component: Gauge,
  args: {
    label: 'Processor in use',
    value: 0.74,
    max: 1,
    levels: LEVELS,
    format: { style: 'percent' },
  },
};
export default meta;

export const Default: StoryObj<GaugeProps> = {
  play: inEnglish(async ({ canvas }) => {
    await expect(canvas.getByRole('meter')).toHaveAttribute('aria-valuetext', '74%, High');
  }),
};

/** Without levels, the arc has the main color of the app. */
export const Plain: StoryObj<GaugeProps> = {
  args: { label: 'Connections', value: 38, max: 120, levels: [], format: {} },
};

/** A dash where nothing was measured, which is not the same as zero. */
export const Unknown: StoryObj<GaugeProps> = { args: { value: null } };
