/** @jsxImportSource #jsx */
import { SettingsIcon } from '@najimu/icons';
import { Button, FormField, Popover, TextField, type PopoverProps } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, waitFor } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';

/**
 * A small surface beside a button, for a few settings or an explanation.
 *
 * - The rest of the page still works while it is open. A click outside or Escape closes it, and the
 *   focus goes back to the button
 * - Without room it opens on the other side, and it stays with the button on scrolling
 * - For a list of actions use `Menu`. If an answer is needed to go on, use `Dialog`
 */
const meta: Meta<PopoverProps> = {
  title: 'Components/Popover',
  parameters: { place: 'center' },
  component: Popover,
  args: {
    label: 'Size…',
    title: 'Size',
    children: (
      <FormField label="Width">
        {(control) => <TextField {...control} defaultValue="320" />}
      </FormField>
    ),
  },
  argTypes: {
    align: { options: ['start', 'center', 'end'], control: 'inline-radio' },
    children: { control: false },
  },
};
export default meta;

export const Default: StoryObj<PopoverProps> = {
  play: inEnglish(async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Size…' });
    await userEvent.click(button);
    const panel = await canvas.findByRole('dialog', { name: 'Size' });
    await waitFor(() => {
      const gap = panel.getBoundingClientRect().top - button.getBoundingClientRect().bottom;
      // In a window of an odd height the button is at half a pixel, and the browser puts the panel at a whole one
      return expect(Math.abs(gap - 6)).toBeLessThan(1);
    });
    await userEvent.click(button);
    await expect(panel).not.toBeVisible();
  }),
};
/** Shown open. The automatic checks look at its colors and its edges too. */
export const Open: StoryObj<PopoverProps> = {
  args: { icon: <SettingsIcon />, label: 'Size' },
  play: inEnglish(async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Size' }));
    await expect(await canvas.findByRole('textbox', { name: 'Width' })).toBeVisible();
  }),
};
/** With a function as its content, something in it can close it. */
export const ClosedFromInside: StoryObj<PopoverProps> = {
  args: { children: (close: () => void) => <Button onClick={close}>Done</Button> },
  play: inEnglish(async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Size…' });
    await userEvent.click(button);
    const done = await canvas.findByRole('button', { name: 'Done' });
    await userEvent.click(done);
    await expect(done).not.toBeVisible();
    await waitFor(() => expect(button).toHaveFocus());
  }),
};
