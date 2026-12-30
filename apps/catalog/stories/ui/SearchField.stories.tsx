/** @jsxImportSource #jsx */
import { SearchField, type SearchFieldProps } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, fn } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';

/**
 * A field for words to search for.
 *
 * - With text in it, there is a button to clear it. Escape does the same
 * - In a dialog, while there is text, Escape is for the field alone: the dialog stays open
 * - Without a visible label, write an `aria-label`. A `placeholder` is not a name
 */
const meta: Meta<SearchFieldProps> = {
  title: 'Input/SearchField',
  id: 'components-searchfield',
  parameters: { place: 420 },
  component: SearchField,
  args: { 'aria-label': 'Search', placeholder: 'Find components' },
};
export default meta;

export const Default: StoryObj<SearchFieldProps> = {
  args: { onInput: fn() },
  play: inEnglish(async ({ canvas, userEvent, args }) => {
    const field = canvas.getByRole('searchbox', { name: 'Search' });
    await expect(canvas.queryByRole('button', { name: 'Clear' })).toBeNull();
    await userEvent.type(field, 'tab');
    await userEvent.click(canvas.getByRole('button', { name: 'Clear' }));
    await expect(field).toHaveValue('');
    await expect(field).toHaveFocus();
    await expect(args.onInput).toHaveBeenCalledTimes(4);
    await userEvent.type(field, 'x{Escape}');
    await expect(field).toHaveValue('');
  }),
};
export const Filled: StoryObj<SearchFieldProps> = { args: { defaultValue: 'button' } };
export const Disabled: StoryObj<SearchFieldProps> = { args: { disabled: true } };
