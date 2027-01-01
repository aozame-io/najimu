/** @jsxImportSource #jsx */
import { SettingsIcon } from '@najimu/icons';
import {
  Button,
  FormField,
  Popover,
  Stack,
  Muted,
  TextField,
  type PopoverProps,
} from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, waitFor } from '@soroe/soroe/test';

import { useState } from '#jsx';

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
/** `active` marks the button while something in it is in effect. The label says it too. */
export const Active: StoryObj<PopoverProps> = {
  args: { label: 'Filter (2)', title: 'Filter', active: true },
};
/** With `open` a shortcut of the app opens it too, and the focus goes in. What is in it is made only then. */
export const OpenedByTheApp: StoryObj<PopoverProps> = {
  render: () => <ByTheApp />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    await expect(canvas.queryByText('Done')).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Open it from here' }));
    const done = await canvas.findByRole('button', { name: 'Done' });
    await waitFor(() => expect(done).toHaveFocus());
    await userEvent.click(done);
    await expect(done).not.toBeVisible();
    await expect(await canvas.findByText('It is closed')).toBeVisible();
    // The app knows that it is closed, and can open it again
    await userEvent.click(canvas.getByRole('button', { name: 'Open it from here' }));
    await waitFor(() => expect(done).toBeVisible());
  }),
};
function ByTheApp() {
  const [open, setOpen] = useState(false);
  return (
    <Stack>
      <Button onClick={() => setOpen(true)}>Open it from here</Button>
      <Muted>{open ? 'It is open' : 'It is closed'}</Muted>
      <Popover label="Size…" title="Size" open={open} onOpenChange={setOpen}>
        {(close) => <Button onClick={close}>Done</Button>}
      </Popover>
    </Stack>
  );
}
/** A press in a frame closes it, though the page does not hear of that press. */
export const BesideAFrame: StoryObj<PopoverProps> = {
  render: (args) => (
    <Stack>
      <Popover {...args} />
      <iframe title="Preview" tabIndex={-1} sandbox="" />
    </Stack>
  ),
  play: inEnglish(async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Size…' }));
    const field = await canvas.findByRole('textbox', { name: 'Width' });
    await expect(field).toBeVisible();
    // As a press in it does
    canvas.getByTitle('Preview').focus();
    dispatchEvent(new Event('blur'));
    await waitFor(() => expect(field).not.toBeVisible());
  }),
};
