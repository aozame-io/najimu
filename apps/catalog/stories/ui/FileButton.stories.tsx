/** @jsxImportSource #jsx */
import { FileButton, type FileButtonProps } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, fn } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';

/**
 * A `Button` that asks for files.
 *
 * - `onFiles` gets those that `accept` names. The others go to `onRefuse`: tell people with a `Notice`
 * - Always check on the server too. The type comes from the name of the file only
 * - It looks as a `Button` does: `emphasis`, `size` and `busy` are the same
 * - In a form that sends the files, use `FileField`. Where files are dropped, use `DropZone`
 */
const meta: Meta<FileButtonProps> = {
  title: 'Input/FileButton',
  id: 'components-filebutton',
  component: FileButton,
  parameters: { place: 'center' },
  args: {
    children: 'Add pictures…',
    accept: 'image/png,image/jpeg',
    multiple: true,
    onFiles: fn(),
    onRefuse: fn(),
  },
};
export default meta;

export const Default: StoryObj<FileButtonProps> = {
  play: inEnglish(async ({ canvasElement, userEvent, args }) => {
    const picture = new File(['x'], 'cat.png', { type: 'image/png' });
    const field = canvasElement.querySelector('input');
    if (field === null) throw new Error('No field');
    await userEvent.upload(field, picture);
    await expect(args.onFiles).toHaveBeenCalledWith([picture]);
  }),
};
export const Busy: StoryObj<FileButtonProps> = { args: { busy: true } };
