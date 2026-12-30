/** @jsxImportSource #jsx */
import { MemberList, type Member, type MemberListProps } from '@najimu/organization/preact';
import { Badge, MenuItem } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import { useState } from '#jsx';

import { MEMBERS, ROLES } from '../screens/organization/data';
import { inEnglish } from '../shared/language';

/**
 * The people of an organization, with the role of each and a menu of what else can be done.
 *
 * - It is made of rows and not of a table: on a phone the role and the menu go below the name
 * - `keepOne` names a role that someone always has to have. The last owner keeps it, and the row says why
 * - `search` finds members in the list. For thousands, `onSearch` and `onLoadMore` leave that to your server
 */
const meta: Meta<MemberListProps> = {
  title: 'Data/Organizations/MemberList',
  id: 'components-memberlist',
  component: MemberList,
  args: { label: 'Members', members: MEMBERS, roles: ROLES, you: 'aoi', keepOne: 'owner' },
};
export default meta;
type Story = StoryObj<MemberListProps>;

const SUSPENDED = <Badge tone="warning">Suspended</Badge>;

function People({ members: first, ...props }: MemberListProps) {
  const [members, setMembers] = useState(first);
  const change = (id: string, next: Partial<Member>): void =>
    setMembers((all) => all.map((one) => (one.id === id ? { ...one, ...next } : one)));
  return (
    <MemberList
      {...props}
      members={members}
      onRole={({ id }, role) => change(id, { role })}
      // oxlint-disable-next-line react/no-unstable-nested-components -- `actions` is called as a function, not drawn as a component
      actions={({ id, inactive = false }, isLast) =>
        isLast ? null : (
          <>
            <MenuItem
              title={inactive ? 'Let in again' : 'Suspend'}
              onClick={() =>
                change(id, {
                  inactive: !inactive,
                  badge: inactive ? undefined : SUSPENDED,
                })
              }
            />
            <MenuItem
              title="Remove"
              onClick={() => setMembers((all) => all.filter((one) => one.id !== id))}
            />
          </>
        )
      }
    />
  );
}

export const Default: Story = {
  args: { search: true },
  render: (args) => <People {...args} />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    // The only owner keeps the role
    await expect(canvas.queryByRole('combobox', { name: 'Role: Aoi Tanaka' })).toBeNull();
    await expect(canvas.getByText(/^The only one with the role Owner/u)).toBeVisible();
    const role = canvas.getByRole('combobox', { name: 'Role: Dai Nguyen' });
    await userEvent.selectOptions(role, 'member');
    await expect(role).toHaveValue('member');
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Search members' }), 'ben');
    await expect(canvas.getAllByRole('listitem')).toHaveLength(1);
    await expect(canvas.getByText('1 result')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await expect(canvas.getAllByRole('listitem')).toHaveLength(4);
  }),
};

/** Without `onRole` and `actions`, for people who may only look. */
export const ReadOnly: Story = {};
