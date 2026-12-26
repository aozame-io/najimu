# Organizations

Beside `@najimu/ui`, the code on this page needs `@najimu/organization`; see [Packages](../install.md#packages).

These are the parts of the screens on which people manage an organization: who is in it, what each of them may do, and which teams
there are. Your app keeps the data and hands it in. The parts show it and tell you what the user wants to change.

**They do not protect anything.** A button that is not there keeps nobody from sending the request behind it. Your server has to check
the role of the user for every request.

## Members

`MemberList` shows each member with their role and a menu of what else can be done. On a phone the role and the menu go below the name.

```tsx file=src/People.tsx live=460
import { MemberList, type Member, type Role } from '@najimu/organization/react';
import { MenuItem } from '@najimu/ui/react';
import { useState } from 'react';

const ROLES: Role[] = [
  { id: 'owner', title: 'Owner', disabled: true },
  { id: 'admin', title: 'Admin' },
  { id: 'member', title: 'Member' },
];

const FIRST: Member[] = [
  { id: 'aoi', name: 'Aoi Tanaka', email: 'aoi@example.com', role: 'owner' },
  { id: 'ben', name: 'Ben Okafor', email: 'ben@example.com', role: 'admin' },
  { id: 'chloe', name: 'Chloé Martin', email: 'chloe@example.com', role: 'member' },
];

export default function People() {
  const [members, setMembers] = useState(FIRST);
  return (
    <MemberList
      label="Members"
      members={members}
      roles={ROLES}
      you="aoi"
      keepOne="owner"
      search
      onRole={({ id }, role) =>
        setMembers(members.map((one) => (one.id === id ? { ...one, role } : one)))
      }
      actions={({ id }, isLast) =>
        isLast ? null : (
          <MenuItem
            title="Remove"
            onClick={() => setMembers(members.filter((one) => one.id !== id))}
          />
        )
      }
    />
  );
}
```

- Leave out `onRole` and `actions` for people who may only look
- `keepOne` names a role that someone always has to have. The last active member with it keeps it, and the row says why. `isLast` tells
  `actions` the same, so that your menu does not offer to remove them
- A role with `disabled` cannot be given to anybody new. `fixed` on a member says why just this one cannot be changed
- `inactive` makes a row paler, for somebody who is suspended. Say so in words too, with a `Badge` in `badge`
- With thousands of members, load them in parts: `onLoadMore` works as in [`List`](./data.md), and `onSearch` leaves the search to your
  server. The list then does not know all members, so `keepOne` does nothing: give `fixed` to the last owner yourself

To choose several members at once, or to sort them by columns, take a [`DataTable`](./data.md).

<!-- props: MemberList Member Role MemberSearch -->

## Invite people

`InviteForm` takes several addresses at once, typed or pasted out of a mail or a table, and one role for all of them.

```tsx file=src/Invite.tsx live=420
import { InviteForm, type Role } from '@najimu/organization/react';
import { useState } from 'react';

const ROLES: Role[] = [
  { id: 'admin', title: 'Admin', description: 'Invites people and changes their roles' },
  { id: 'member', title: 'Member', description: 'Works on all projects' },
];

/** Your request goes here. */
const send = () => new Promise<void>((done) => setTimeout(done, 1000));

export default function InvitePeople() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  return (
    <InviteForm
      roles={ROLES}
      defaultRole="member"
      busy={busy}
      error={error}
      check={(email) => (email === 'ben@example.com' ? 'Already a member' : undefined)}
      onInvite={async () => {
        setBusy(true);
        setError(undefined);
        try {
          await send();
        } catch {
          setError('The invitations could not be sent.');
        }
        setBusy(false);
      }}
    />
  );
}
```

- Set `busy` in `onInvite`, before you wait for anything. When it is over, the form is empty again. With an `error`, what was typed stays
- Leave `defaultRole` out, or take the role that can do least. A slip should not make an administrator
- `check` refuses an address with a reason, such as somebody who is a member already
- An address that looks right can still be wrong. Only the mail that arrives shows it

The field for the addresses is `EmailsField`. It also works alone in a [`FormField`](../forms.md), and with a `name` in a form without any state.

<!-- props: InviteForm Invite EmailsField -->

## Open invitations

`InvitationList` shows the invitations that nobody has answered yet. After `expires`, one says that it has expired.

```tsx file=src/OpenInvitations.tsx live
import { InvitationList, type Role } from '@najimu/organization/react';

const ROLES: Role[] = [{ id: 'member', title: 'Member' }];

export default function OpenInvitations() {
  return (
    <InvitationList
      label="Invitations"
      roles={ROLES}
      now="2026-12-26T09:00:00Z"
      invitations={[
        {
          id: 'emi',
          email: 'emi@example.com',
          role: 'member',
          sent: '2026-12-24T09:00:00Z',
          expires: '2026-12-31T09:00:00Z',
        },
        {
          id: 'farid',
          email: 'farid@example.com',
          role: 'member',
          sent: '2026-12-10T09:00:00Z',
          expires: '2026-12-17T09:00:00Z',
        },
      ]}
      onResend={({ id }) => console.log('send again', id)}
      onRevoke={({ id }) => console.log('take back', id)}
    />
  );
}
```

Taking one back has to make the link in its mail useless, which only your server can do. Leave `now` out in your app: the list then
takes the clock of the browser and goes on by itself.

<!-- props: InvitationList Invitation -->

## What each role may do

`PermissionTable` has a row for each permission and a column for each role.

```tsx file=src/Permissions.tsx live=360
import {
  PermissionTable,
  type AllowedByRole,
  type Permission,
  type PermissionRole,
} from '@najimu/organization/react';
import { useState } from 'react';

const ROLES: PermissionRole[] = [
  { id: 'owner', title: 'Owner', fixed: true },
  { id: 'admin', title: 'Admin' },
  { id: 'member', title: 'Member' },
];

const PERMISSIONS: Permission[] = [
  { id: 'project.view', title: 'View projects', group: 'Projects' },
  { id: 'project.edit', title: 'Edit projects', group: 'Projects', needs: ['project.view'] },
  { id: 'people.view', title: 'View members', group: 'Members' },
  { id: 'people.invite', title: 'Invite members', group: 'Members', needs: ['people.view'] },
];

const FIRST: AllowedByRole = {
  owner: PERMISSIONS.map(({ id }) => id),
  admin: PERMISSIONS.map(({ id }) => id),
  member: ['project.view', 'project.edit'],
};

export default function Permissions() {
  const [allowed, setAllowed] = useState(FIRST);
  return (
    <PermissionTable
      label="Permissions"
      roles={ROLES}
      permissions={PERMISSIONS}
      value={allowed}
      onChange={setAllowed}
    />
  );
}
```

- `needs` ties permissions together: who may edit has to be able to look. Turning on Edit turns on View, turning off View turns off
  Edit, and a screen reader says what changed along with it
- A role with `fixed` cannot be changed, such as an owner who may do everything
- `readOnly` shows signs in place of the checkboxes
- Save the changes together, with an [`UnsavedBar`](../screens/settings.md#a-row-for-each-setting). One change alone, half way to what is
  meant, could lock somebody out

<!-- props: PermissionTable Permission PermissionRole PermissionChange -->

## Teams

`OrgChart` shows which team is in which, who leads it and how many people it has. The number below a team opens and closes the teams
in it. Where there is no room beside each other, the teams go below each other; `outline` does so at any width.

```tsx file=src/Teams.tsx live=460
import { OrgChart, type OrgUnit } from '@najimu/organization/react';
import { useState } from 'react';

const UNITS: OrgUnit[] = [
  {
    id: 'harbor',
    title: 'Harbor Coffee',
    lead: { name: 'Aoi Tanaka', title: 'Managing director' },
    count: 48,
    children: [
      {
        id: 'product',
        title: 'Product',
        lead: { name: 'Ben Okafor' },
        count: 21,
        children: [
          { id: 'design', title: 'Design', count: 6 },
          { id: 'development', title: 'Development', count: 15 },
        ],
      },
      { id: 'sales', title: 'Sales', lead: { name: 'Chloé Martin' }, count: 18 },
    ],
  },
];

export default function Teams() {
  const [team, setTeam] = useState<string>();
  return <OrgChart label="Teams" units={UNITS} selected={team} onSelect={setTeam} />;
}
```

The chart does not move teams by dragging. In a large chart the place to drop would be far outside the window, and not everybody can
drag. Let the user choose a team and then its new place, with a [`TreeSelect`](./choosing.md) in a [`Dialog`](./overlays.md). The
sample below does it that way.

<!-- props: OrgChart OrgUnit -->

## Switch between organizations

`OrgSwitcher` shows the open organization and opens the list of the others. It goes at the start of the bar of an
[`AppLayout`](./layout.md), as its `title`.

```tsx file=src/Switcher.tsx live=320
import { OrgSwitcher } from '@najimu/organization/react';
import { MenuItem } from '@najimu/ui/react';
import { useState } from 'react';

const ORGANIZATIONS = [
  { id: 'harbor', name: 'Harbor Coffee', detail: 'Business plan' },
  { id: 'lighthouse', name: 'Lighthouse Studio', detail: 'Free plan' },
];

export default function Switcher() {
  const [open, setOpen] = useState('harbor');
  return (
    <OrgSwitcher organizations={ORGANIZATIONS} selected={open} onSelect={setOpen}>
      <MenuItem title="New organization" onClick={() => console.log('new')} />
    </OrgSwitcher>
  );
}
```

When another one is chosen, load everything anew, and drop what is still on its way: an answer that comes late must not show the data
of one organization in another.

<!-- props: OrgSwitcher Organization -->

## Whole screens to copy

The catalog has the screens put together, under
[Examples / Manage an organization](https://aozame-io.github.io/najimu/catalog/?path=/story/examples-manage-an-organization--people):
members with invitations, roles, and teams that can be moved. The files are in `packages/catalog/stories/organization`.
