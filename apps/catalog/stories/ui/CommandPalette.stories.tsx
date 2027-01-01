/** @jsxImportSource #jsx */
import { LinkIcon, MoonIcon, PlusIcon } from '@najimu/icons';
import { Button, CommandPalette, type CommandPaletteProps } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, fn, waitFor } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';

type Args = CommandPaletteProps & { id: string; onClick: () => void };

/**
 * Find anything the app can do by its name, and run it.
 *
 * - `<Button opens={id}>` opens it. For a shortcut such as ⌘K, the app keeps `open`
 * - Do not put actions only here. It is a faster way to what menus and buttons do too
 * - Put other words that people may type in `keywords`
 */
const meta: Meta<Args> = {
  title: 'Components/CommandPalette',
  parameters: { place: 'center' },
  component: CommandPalette,
  args: {
    id: 'commands',
    title: 'Commands',
    searchLabel: 'Find a command',
    onClick: fn(),
  },
  render: ({ onClick, ...args }) => (
    <>
      <Button opens={args.id}>Commands…</Button>
      <CommandPalette
        {...args}
        commands={[
          {
            id: 'new',
            title: 'New story',
            icon: <PlusIcon />,
            keys: 'N',
            group: 'Stories',
            onClick,
          },
          { id: 'copy', title: 'Copy the link', icon: <LinkIcon />, group: 'Stories', onClick },
          {
            id: 'dark',
            title: 'Dark theme',
            icon: <MoonIcon />,
            keywords: 'night',
            group: 'View',
            onClick,
          },
        ]}
      />
    </>
  ),
};
export default meta;

export const Default: StoryObj<Args> = {
  play: inEnglish(async ({ canvas, userEvent, args }) => {
    const button = canvas.getByRole('button', { name: 'Commands…' });
    await userEvent.click(button);
    const field = await canvas.findByRole('combobox', { name: 'Find a command' });
    await expect(field).toHaveFocus();
    await userEvent.type(field, 'night');
    await waitFor(() => expect(canvas.getAllByRole('option')).toHaveLength(1));
    await userEvent.keyboard('{Enter}');
    await expect(args.onClick).toHaveBeenCalledOnce();
    await waitFor(() => expect(button).toHaveFocus());
  }),
};
/** Shown open. */
export const Open: StoryObj<Args> = {
  play: inEnglish(async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Commands…' }));
    await expect(await canvas.findByRole('option', { name: /^New story/u })).toBeVisible();
  }),
};
/** With `onSearch` the app finds the commands, such as on a server. */
export const FoundElsewhere: StoryObj<Args> = {
  args: { onSearch: fn() },
  play: inEnglish(async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Commands…' }));
    const field = await canvas.findByRole('combobox', { name: 'Find a command' });
    await userEvent.type(field, 'x');
    await expect(args.onSearch).toHaveBeenCalledWith('x');
    await expect(canvas.getAllByRole('option')).toHaveLength(3);
  }),
};
