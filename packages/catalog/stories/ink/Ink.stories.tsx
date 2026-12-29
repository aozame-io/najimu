/** @jsxImportSource #jsx */
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import { inEnglish } from '../language';
import { OrdersApp } from './orders';
import type { Paper } from './papers';
import { BothThemes, Parts } from './parts';

/**
 * The parts take their color from the ink of the logo, and the gaps between them from its n.
 *
 * - **A block of ink** is what is chosen, and the one thing to do.
 * - **A thin line** is around what can be pressed
 * - **A darker line** is around what can be written in
 * - **A gap** parts two things: the ground shows through it, as between the legs of the n
 */
const meta: Meta = { title: 'Examples/Ink', component: Parts };
export default meta;

export const AllParts: StoryObj = {};

export const LightAndDark: StoryObj = {
  render: () => <BothThemes />,
};

/** A whole screen: what has to leave the shop today, in the order in which it is picked up. */
export const Orders: StoryObj<{ paper: Paper }> = {
  parameters: { place: 'page' },
  args: { paper: 'middle' },
  argTypes: { paper: { options: ['light', 'middle', 'strong'], control: 'inline-radio' } },
  render: ({ paper }) => <OrdersApp paper={paper} />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    await expect(canvas.queryByRole('button', { name: /^Hand over/u })).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Pack: Kimura Store' }));
    await userEvent.click(canvas.getByRole('button', { name: /^Hand over/u }));
    await expect(canvas.queryByText('Kimura Store')).toBeNull();
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent('6');
  }),
};
/** The same on a lighter paper. */
export const LightPaper: StoryObj<{ paper: Paper }> = { ...Orders, args: { paper: 'light' } };
/** The same on a stronger paper. */
export const StrongPaper: StoryObj<{ paper: Paper }> = { ...Orders, args: { paper: 'strong' } };
