/** @jsxImportSource #jsx */
import { InviteForm, type InviteFormProps } from '@najimu/organization/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, waitFor } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';
import { ROLES } from '../screens/organization/data';

/**
 * Invites several people at once, with one role for all.
 *
 * - Each role says what it can do. One that is `disabled` cannot be given
 * - Leave `defaultRole` out, or take the one that can do least: a slip should not make an admin
 * - `busy` while the invitations are sent. With an `error` what was typed stays, else the form is empty again
 */
const meta: Meta<InviteFormProps> = {
  title: 'Data/Organizations/InviteForm',
  id: 'components-inviteform',
  component: InviteForm,
  args: { roles: ROLES, onInvite: () => undefined },
};
export default meta;
type Story = StoryObj<InviteFormProps>;

export const Default: Story = {
  play: inEnglish(async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('textbox', { name: /^Email addresses/u });
    // The address is taken by the press on the button, which works at the first try
    await userEvent.type(field, 'emi@example.com');
    await userEvent.click(canvas.getByRole('combobox', { name: /^Role/u }));
    await userEvent.click(await canvas.findByRole('option', { name: /^Viewer/u }));
    await expect(canvas.getByText('emi@example.com', { selector: 'li *' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Send invitations' }));
    await waitFor(() => expect(canvas.queryByRole('listitem')).toBeNull());
  }),
};
/** The role that can do least is chosen already. */
export const Failure: Story = {
  args: {
    defaultRole: 'viewer',
    error: 'The invitations could not be sent. Try again in a minute.',
  },
};
