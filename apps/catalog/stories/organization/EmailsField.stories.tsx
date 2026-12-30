/** @jsxImportSource #jsx */
import { EmailsField, type EmailsFieldProps } from '@najimu/organization/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';

/**
 * Several email addresses, typed or pasted out of a mail or a table.
 *
 * - Commas, semicolons, spaces and line breaks separate them, also the ones of a Japanese keyboard. Of `Ada <ada@example.com>` it takes the address
 * - What is no address is not dropped: it stays in the field, which says so, and the form is not sent
 * - `check` refuses one with a reason, such as somebody who is a member already
 * - Backspace in the empty field takes the last address back into it, to put a letter right
 */
const meta: Meta<EmailsFieldProps> = {
  title: 'Data/Organizations/EmailsField',
  id: 'components-emailsfield',
  parameters: { place: 420 },
  component: EmailsField,
  args: {
    'aria-label': 'Email addresses',
    defaultValue: ['aoi@example.com'],
    check: (email) => (email === 'ben@example.com' ? 'Already a member' : undefined),
  },
};
export default meta;

export const Default: StoryObj<EmailsFieldProps> = {
  play: inEnglish(async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('textbox', { name: 'Email addresses' });
    await userEvent.type(field, 'chloe@example.com, dai@example{Enter}');
    await expect(canvas.getByRole('button', { name: 'Remove chloe@example.com' })).toBeVisible();
    await expect(field).toHaveValue('dai@example');
    await expect(field).toBeInvalid();
    await expect(field).toHaveAccessibleDescription('Not an email address: dai@example');
    await userEvent.type(field, '.com{Enter}');
    await expect(field).toHaveValue('');
    await userEvent.type(field, 'ben@example.com{Enter}');
    await expect(field).toHaveAccessibleDescription('ben@example.com: Already a member');
  }),
};
