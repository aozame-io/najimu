/** @jsxImportSource #jsx */
import { FlameGraph, type FlameGraphProps } from '@najimu/charts/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, userEvent } from '@soroe/soroe/test';

import { REQUEST } from '../shared/flowData';
import { inEnglish } from '../shared/language';

/**
 * Where the time went: each function is as wide as what was spent in it, below the one that called it.
 *
 * - A press makes a frame as wide as the chart. One above it goes back
 * - Below are the numbers of the frame at the pointer, also what it spent in itself
 * - With the keyboard, the arrows go through the tree, Enter zooms in and Escape goes back
 */
const meta: Meta<FlameGraphProps> = {
  title: 'Data/Charts/FlameGraph',
  id: 'charts-flamegraph',
  component: FlameGraph,
  args: {
    label: 'One request',
    root: REQUEST,
    format: { style: 'unit', unit: 'millisecond' },
  },
};
export default meta;

export const Default: StoryObj<FlameGraphProps> = {
  play: inEnglish(async ({ canvas, step }) => {
    await step('a press zooms in', async () => {
      await userEvent.click(canvas.getByRole('treeitem', { name: /^listOrders/u }));
      await expect(canvas.queryByRole('treeitem', { name: /^render/u })).toBeNull();
    });
    await step('the arrows go through it', async () => {
      await userEvent.keyboard('{ArrowDown}');
      await expect(canvas.getByRole('treeitem', { name: 'query, 214 ms, 51.9%' })).toHaveFocus();
      await userEvent.keyboard('{ArrowRight}');
      await expect(canvas.getByRole('treeitem', { name: /^withPrices/u })).toHaveFocus();
    });
    await step('Escape shows all again', async () => {
      await userEvent.keyboard('{Escape}');
      await expect(canvas.getByRole('treeitem', { name: /^render/u })).toBeVisible();
    });
  }),
};

/** Those with the text in their name stand out: a function that is called from several places. */
export const Highlight: StoryObj<FlameGraphProps> = { args: { highlight: 'execute' } };
