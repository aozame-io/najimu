/** @jsxImportSource #jsx */
import { Image } from '@najimu/media/preact';
import { CopyButton, Stack, type CopyButtonProps } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';
import { HILLS } from '../shared/pictures';

/**
 * Puts a text or a picture on the clipboard.
 *
 * - It says that it copied, in words and to screen readers
 * - When nothing was copied, the reason shows with what to do next
 * - Browsers allow it only on `https` and `localhost`
 */
const meta: Meta<CopyButtonProps> = {
  title: 'Components/CopyButton',
  parameters: { place: 'center' },
  component: CopyButton,
  argTypes: {
    image: { control: false },
    onCopy: { control: false },
    onError: { control: false },
    errors: { control: false },
  },
};
export default meta;

export const Default: StoryObj<CopyButtonProps> = {
  args: { text: 'https://example.com/r/8f2k' },
  play: inEnglish(async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Copy' }));
    await expect(await canvas.findByText('Copied')).toBeVisible();
  }),
};

/** `image` takes a file, an address, or a function that makes the file. It is copied as a PNG, the format that every browser takes. */
export const Picture: StoryObj<CopyButtonProps> = {
  args: { image: HILLS },
  render: (args) => (
    <Stack>
      <Image src={HILLS} alt="Green hills under a pale sun" width={320} height={180} />
      <CopyButton {...args} />
    </Stack>
  ),
};

/** The picture could not be made. The reason is an alert. Other words go in `errors`. */
export const NotCopied: StoryObj<CopyButtonProps> = {
  args: { image: () => Promise.reject(new Error('No picture')) },
  play: inEnglish(async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Copy' }));
    await expect(await canvas.findByRole('alert')).toHaveTextContent(
      'It could not be copied. Try again.',
    );
  }),
};
