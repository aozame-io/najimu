/** @jsxImportSource #jsx */
import type { Meta, StoryObj } from '@soroe/soroe';

import { BothThemes, Parts } from './parts';

/**
 * The parts take their color from the ink of the logo, and the gaps between them from its n.
 *
 * - **A block of ink** is what is chosen, and the one thing to do.
 * - **A thin line** is around what can be pressed
 * - **A darker line** is around what can be written in
 * - **A gap** parts two things: the ground shows through it, as between the legs of the n
 */
const meta: Meta = { title: 'Design system/Ink', component: Parts };
export default meta;

export const AllParts: StoryObj = {};

export const LightAndDark: StoryObj = {
  render: () => <BothThemes />,
};
