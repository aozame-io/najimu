/** @jsxImportSource #jsx */
import { InvitationList, type InvitationListProps } from '@najimu/organization/preact';
import { Empty } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';

import { INVITATIONS, NOW, ROLES } from '../screens/organization/data';

/**
 * The invitations that nobody has answered yet. After `expires` one says `Expired`, and `onResend` sends it
 * again. Taking one back has to make the link in its mail useless: that is up to your server.
 */
const meta: Meta<InvitationListProps> = {
  title: 'Data/Organizations/InvitationList',
  id: 'components-invitationlist',
  component: InvitationList,
  args: {
    label: 'Invitations',
    invitations: INVITATIONS,
    roles: ROLES,
    now: NOW,
    onResend: () => undefined,
    onRevoke: () => undefined,
  },
};
export default meta;
type Story = StoryObj<InvitationListProps>;

export const Default: Story = {};
export const NothingOpen: Story = {
  args: { invitations: [], empty: <Empty title="No open invitations" /> },
};
