/** @jsxImportSource #jsx */
import { DropZone, type DropZoneProps } from '@najimu/files/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, fn } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';

/**
 * A place to drop files.
 *
 * - It has the browser's own button to choose files, for people who cannot drag
 * - What is dropped is checked against `accept`. What does not match goes to `onRefuse`: tell
 *   people with a `Notice`
 * - Always check on the server too. The type comes from the name of the file only
 * - While the files are sent, show them in an `UploadList`. `busy` stops more from being added
 * - Without room for it, use `FileField`. Files can be dropped there too
 */
const meta: Meta<DropZoneProps> = {
  title: 'Input/DropZone',
  id: 'components-dropzone',
  component: DropZone,
  args: {
    title: 'Drop pictures here, or choose them',
    hint: 'PNG or JPEG, up to 5 MB',
    accept: 'image/png,image/jpeg',
    multiple: true,
    onFiles: fn(),
    onRefuse: fn(),
  },
};
export default meta;

export const Default: StoryObj<DropZoneProps> = {
  play: inEnglish(async ({ canvas, userEvent, args }) => {
    const picture = new File(['x'], 'cat.png', { type: 'image/png' });
    await userEvent.upload(canvas.getByLabelText(args.title, { selector: 'input' }), picture);
    await expect(args.onFiles).toHaveBeenCalledWith([picture]);
  }),
};

/** While `busy`, no more files can be added. The focus stays on the button of the browser. */
export const Busy: StoryObj<DropZoneProps> = {
  args: { busy: true },
  play: inEnglish(async ({ canvas, args }) => {
    await expect(canvas.getByRole('group', { name: args.title })).toHaveAttribute(
      'aria-busy',
      'true',
    );
  }),
};

/** Files that are too large, and more than there is room for, go to `onRefuse` with the reason. */
export const WithLimits: StoryObj<DropZoneProps> = {
  args: { maxFileSize: 5, maxFiles: 1, hint: 'One picture, up to 5 bytes' },
  play: inEnglish(async ({ canvas, userEvent, args }) => {
    const small = new File(['x'], 'small.png', { type: 'image/png' });
    const large = new File(['too large'], 'large.png', { type: 'image/png' });
    const second = new File(['y'], 'second.png', { type: 'image/png' });
    await userEvent.upload(canvas.getByLabelText(args.title, { selector: 'input' }), [
      large,
      small,
      second,
    ]);
    await expect(args.onFiles).toHaveBeenCalledWith([small]);
    await expect(args.onRefuse).toHaveBeenCalledWith(
      [large, second],
      [
        { file: large, reason: 'size' },
        { file: second, reason: 'count' },
      ],
    );
  }),
};
