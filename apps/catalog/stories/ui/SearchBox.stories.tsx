/** @jsxImportSource #jsx */
import { SearchBox, type ListItem, type SearchBoxProps } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, fn, waitFor } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';

const ITEMS: ListItem[] = [
  { id: 'sencha', title: 'Sencha', group: 'Searched before' },
  { id: 'oat', title: 'Oat milk', group: 'Searched before' },
  { id: 'tea', title: 'Green tea', description: '12 products', group: 'Categories' },
  { id: 'black', title: 'Black tea', description: '8 products', group: 'Categories' },
  { id: 'pots', title: 'Teapots', description: '5 products', group: 'Categories' },
];

/**
 * A field to search with, which suggests something while the user types.
 *
 * - Enter searches for the words, whether they are in the list or not: `onSubmit`. To choose only from
 *   the list, use `ComboBox`
 * - `items` are what was searched before, pages, or people. With `onSearch` your server finds them
 * - A suggestion that is chosen is searched for. With `onChoose` you decide, such as to open its page
 */
const meta: Meta<SearchBoxProps> = {
  title: 'Input/SearchBox',
  id: 'components-searchbox',
  parameters: { place: 420 },
  component: SearchBox,
  args: {
    'aria-label': 'Search the shop',
    placeholder: 'Search the shop',
    items: ITEMS,
    onSubmit: fn(),
  },
  argTypes: { items: { control: false } },
};
export default meta;

export const Default: StoryObj<SearchBoxProps> = {
  play: inEnglish(async ({ canvas, userEvent, args }) => {
    const field = canvas.getByRole('combobox', { name: 'Search the shop' });
    await userEvent.type(field, 'tea');
    await waitFor(() => expect(canvas.getByRole('option', { name: /Teapots/u })).toBeVisible());
    await userEvent.keyboard('{Enter}');
    await expect(args.onSubmit).toHaveBeenCalledWith('tea');
    await waitFor(() => expect(field).toHaveAttribute('aria-expanded', 'false'));
  }),
};
/** Shown open. */
export const Open: StoryObj<SearchBoxProps> = {
  play: inEnglish(async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('combobox'));
    await waitFor(() => expect(canvas.getByRole('option', { name: 'Oat milk' })).toBeVisible());
  }),
};
