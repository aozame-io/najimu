/** @jsxImportSource #jsx */
import { Button, Dialog, DialogActions, Heading, Stack, type DialogProps } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, waitFor } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';

/** Opened by a button, which names it. */
type Args = DialogProps & { id: string };

/**
 * Only for when an answer is needed before going on.
 *
 * - `<Button opens="id">` opens it; `<Button closes="id">` or Escape closes it, even without
 *   JavaScript
 * - The title is a verb: what is about to happen. Put the buttons in `DialogActions`, the one that
 *   goes on last
 */
const meta: Meta<Args> = {
  title: 'Components/Dialog',
  parameters: { place: 'center' },
  component: Dialog,
  subcomponents: { DialogActions },
  args: {
    id: 'delete',
    title: 'Delete the file?',
    description: 'You cannot get it back.',
    wide: false,
  },
  render: (args) => (
    <>
      <Button opens={args.id}>Delete…</Button>
      <Dialog {...args}>
        <DialogActions>
          <Button closes={args.id}>Cancel</Button>
          <Button closes={args.id}>Delete</Button>
        </DialogActions>
      </Dialog>
    </>
  ),
};
export default meta;

export const Default: StoryObj<Args> = {
  play: inEnglish(async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Delete…' }));
    const shown = await canvas.findByRole('dialog', { name: 'Delete the file?' });
    await expect(shown).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(shown).not.toBeVisible());
  }),
};
export const Wide: StoryObj<Args> = { args: { id: 'delete-wide', wide: true } };

/** All of the window, to play or to present something. The title is for screen readers alone. */
export const Fullscreen: StoryObj<Args> = {
  args: { id: 'slides', title: 'Slides', description: undefined, fullscreen: true },
  render: (args) => (
    <>
      <Button opens={args.id}>Present</Button>
      <Dialog {...args}>
        <Stack>
          <Button closes={args.id}>End</Button>
          <Heading level={3}>Our coffee, from the farm to the cup</Heading>
        </Stack>
      </Dialog>
    </>
  ),
  play: inEnglish(async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Present' }));
    const shown = await canvas.findByRole('dialog', { name: 'Slides' });
    await waitFor(() => expect(shown.getBoundingClientRect().width).toBe(window.innerWidth));
    await expect(shown.getBoundingClientRect().height).toBe(window.innerHeight);
    await userEvent.click(canvas.getByRole('button', { name: 'End' }));
    await waitFor(() => expect(shown).not.toBeVisible());
  }),
};
