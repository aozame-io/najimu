/** @jsxImportSource #jsx */
import {
  Button,
  Disclosure,
  Highlight,
  Link,
  RelativeTime,
  Stack,
  type DisclosureProps,
} from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, fn, waitFor } from '@soroe/soroe/test';

import { useState } from '#jsx';

import { inEnglish } from '../shared/language';

/**
 * - `Link`: a link in a sentence or a list. To make it look like a button, use `ButtonLink`
 * - `Disclosure`: details for those who want them. Nothing that people need goes in here
 * - `Highlight`: marks in a text the words that were searched for
 * - `RelativeTime`: a moment as its distance from now, in the words of the language. The exact time
 *   shows when it is pointed at
 */
const meta: Meta<DisclosureProps> = {
  title: 'Components/Text',
  component: Disclosure,
  subcomponents: { Link, Highlight, RelativeTime },
  args: { title: 'Details', open: false, onOpenChange: fn(), children: 'It ran on Chrome 141.' },
};
export default meta;

export const Details: StoryObj<DisclosureProps> = {
  play: inEnglish(async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByText('It ran on Chrome 141.')).not.toBeVisible();
    await userEvent.click(canvas.getByText('Details'));
    await expect(canvas.getByText('It ran on Chrome 141.')).toBeVisible();
    await waitFor(() => expect(args.onOpenChange).toHaveBeenCalledExactlyOnceWith(true));
  }),
};
/** `open` of the app opens it too. `onOpenChange` is only for what the reader does. */
export const OpenedByTheApp: StoryObj<DisclosureProps> = {
  render: function OpenedByTheApp({ onOpenChange, ...args }) {
    const [open, setOpen] = useState(false);
    return (
      <Stack gap="s">
        <Button onClick={() => setOpen(!open)}>Show the details</Button>
        <Disclosure
          {...args}
          open={open}
          onOpenChange={(next) => {
            setOpen(next);
            onOpenChange?.(next);
          }}
        />
      </Stack>
    );
  },
  play: inEnglish(async ({ canvas, canvasElement, userEvent, args }) => {
    const told = async (): Promise<void> => {
      await new Promise((resolve) => {
        canvasElement.querySelector('details')?.addEventListener('toggle', resolve, { once: true });
      });
    };
    const opened = told();
    await userEvent.click(canvas.getByRole('button', { name: 'Show the details' }));
    await opened;
    await expect(canvas.getByText('It ran on Chrome 141.')).toBeVisible();
    await expect(args.onOpenChange).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByText('Details'));
    await waitFor(() => expect(args.onOpenChange).toHaveBeenCalledExactlyOnceWith(false));
  }),
};
export const InAText: StoryObj<DisclosureProps> = {
  render: () => (
    <span>
      See the <Link href="https://aozame-io.github.io/najimu/">documentation</Link> first.
    </span>
  ),
};

/** Upper and lower case are the same, and several words can be marked at once. */
export const Found: StoryObj<DisclosureProps> = {
  render: () => (
    <span>
      <Highlight query={['button', 'icon']}>A Button with an icon, and an IconButton.</Highlight>
    </span>
  ),
  play: async ({ canvasElement }) => {
    const marks = [...canvasElement.querySelectorAll('mark')].map((el) => el.textContent);
    await expect(marks).toEqual(['Button', 'icon', 'Icon', 'Button']);
  },
};
/**
 * Counted from `now` here, so that the story is the same every day. Without `now` it counts from
 * the clock of the browser and keeps up with it.
 */
export const Times: StoryObj<DisclosureProps> = {
  render: () => (
    <Stack gap="s">
      <RelativeTime date="2026-12-22T11:57:00Z" now="2026-12-22T12:00:00Z" />
      <RelativeTime date="2026-12-21T12:00:00Z" now="2026-12-22T12:00:00Z" />
      <RelativeTime date="2027-03-01T12:00:00Z" now="2026-12-22T12:00:00Z" />
    </Stack>
  ),
  play: inEnglish(async ({ canvasElement }) => {
    const texts = [...canvasElement.querySelectorAll('time')].map((el) => el.textContent);
    await expect(texts).toEqual(['3 minutes ago', 'yesterday', 'in 2 months']);
  }),
};
