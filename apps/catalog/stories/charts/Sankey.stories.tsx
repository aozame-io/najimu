/** @jsxImportSource #jsx */
import { Sankey, type SankeyProps } from '@najimu/charts/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import { VISITS } from '../shared/flowData';
import { inEnglish } from '../shared/language';

/**
 * How much goes from where to where, over several steps: visitors from their first page to the order,
 * costs from the budget to the teams.
 *
 * - A flow is as thick as its number, and a node as high as all that goes through it
 * - The number of a flow and its share show at the pointer, and are a list for screen readers
 * - A flow only goes on. One that leads back to where it came from is an error
 */
const meta: Meta<SankeyProps> = {
  title: 'Data/Charts/Sankey',
  id: 'charts-sankey',
  component: Sankey,
  args: { label: 'Visits to the shop', flows: VISITS },
};
export default meta;

export const Default: StoryObj<SankeyProps> = {
  play: inEnglish(async ({ canvas }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(10);
  }),
};

/** A color for the nodes that matter. What goes out of them has it too. */
export const Colors: StoryObj<SankeyProps> = {
  args: { colors: { 'Search engine': 7, Newsletter: 2, Direct: 3 } },
};
