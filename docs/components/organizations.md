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

## Invite people (InviteForm) {#invite-people}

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

```tsx file=src/Emails.tsx live
import { EmailsField } from '@najimu/organization/react';
import { FormField } from '@najimu/ui/react';
import { useState } from 'react';

export default function Emails() {
  const [emails, setEmails] = useState<string[]>(['ada@example.com']);
  return (
    <FormField label="Send the report to">
      {(control) => <EmailsField {...control} value={emails} onChange={setEmails} />}
    </FormField>
  );
}
```

<!-- props: InviteForm Invite EmailsField -->

## Open invitations (InvitationList) {#open-invitations}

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

## What each role may do (PermissionTable) {#what-each-role-may-do}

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

## Teams (OrgChart) {#teams}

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

The chart changes nothing itself. To let people put the departments in order, take an [`OrgEditor`](#departments-and-their-people) and
hand its data to the chart with `orgUnits`.

<!-- props: OrgChart OrgUnit -->

## Departments and their people (OrgEditor) {#departments-and-their-people}

`OrgEditor` puts an organization in order. Departments are added, named, moved and deleted, and people get a department and a title. It
works with a finger, with the keyboard and on a phone, so nothing has to be dragged.

```tsx file=src/Departments.tsx live=460
import { OrgEditor, type OrgData } from '@najimu/organization/react';
import { MenuItem } from '@najimu/ui/react';
import { useState } from 'react';

const FIRST: OrgData = {
  units: [
    { id: 'harbor', name: 'Harbor Coffee' },
    { id: 'product', name: 'Product', parent: 'harbor' },
    { id: 'sales', name: 'Sales', parent: 'harbor' },
  ],
  members: [
    { id: 'aoi', name: 'Aoi Tanaka', unit: 'harbor', title: 'Managing director' },
    { id: 'ben', name: 'Ben Okafor', unit: 'product', title: 'Head of product' },
    { id: 'chloe', name: 'Chloé Martin', unit: 'sales' },
    { id: 'dai', name: 'Dai Nguyen' },
  ],
};

export default function Departments() {
  const [org, setOrg] = useState(FIRST);
  return (
    <OrgEditor
      label="Departments"
      search
      value={org}
      onChange={(next, change) => {
        setOrg(next);
        console.log('save', change);
      }}
      memberActions={({ id }) => (
        <MenuItem
          title="Remove"
          tone="danger"
          onClick={() => setOrg({ ...org, members: org.members.filter((one) => one.id !== id) })}
        />
      )}
    />
  );
}
```

- The data are two plain lists, as a database has them. A department says in `parent` which one it is in, and a person in `unit`
- `onChange` gets everything as it is now, and a `change` with only what is new, for a request that saves just that
- Deleting asks first. The people and the departments in a deleted one move one level up, so nobody gets lost
- `titles` in the data are the titles to choose from. Those that people have already are there by themselves, and a new one can be typed
- People come from your app. `memberActions` and `unitActions` are the places for a `MenuItem` that adds, edits or removes them
- `readOnly` shows the same without buttons, for people who may only look
- A person is in one department. The order of the departments is that of the list, and the editor does not change it

`orgUnits(org)` makes the tree out of the two lists, with the number of people: for an `OrgChart`, or for the `items` of a
[`TreeSelect`](./choosing.md).

<!-- props: OrgEditor OrgData OrgDepartment OrgMember -->

## Choose a person or a department (OrgSelect) {#choose-a-person-or-a-department}

`OrgSelect` is a field that finds one person, one department or one title by typing. `kind` says which of them. People are also found by
their department, their title and their address.

```tsx file=src/Approver.tsx live=320
import { OrgSelect, type OrgData, type OrgKind } from '@najimu/organization/react';
import { Button, FormField, SegmentedControl, Stack } from '@najimu/ui/react';
import { useState } from 'react';

const ORG: OrgData = {
  units: [
    { id: 'harbor', name: 'Harbor Coffee' },
    { id: 'sales', name: 'Sales', parent: 'harbor' },
  ],
  members: [
    { id: 'aoi', name: 'Aoi Tanaka', unit: 'harbor', title: 'Managing director' },
    { id: 'chloe', name: 'Chloé Martin', unit: 'sales', title: 'Head of sales' },
  ],
};

const KINDS: { id: OrgKind; title: string }[] = [
  { id: 'person', title: 'Person' },
  { id: 'unit', title: 'Department' },
  { id: 'title', title: 'Title' },
];

export default function Approver() {
  const [kind, setKind] = useState<OrgKind>('person');
  return (
    <form>
      <Stack>
        <SegmentedControl
          label="Approved by"
          name="kind"
          items={KINDS}
          value={kind}
          onChange={setKind}
        />
        <FormField label="Approver" required>
          {(control) => <OrgSelect {...control} key={kind} org={ORG} kind={kind} name="approver" />}
        </FormField>
        <Button type="submit">Save</Button>
      </Stack>
    </form>
  );
}
```

- The value is the id, and for a title the title itself. `onChange` also gets the item, with the name as `title`
- With a `name` a form sends the id, without any state in your app
- Let the user choose the kind first where all three are possible, as above. A new `key` empties the field when the kind changes
- Somebody who left the organization stays chosen, and the field says so. Your server should check that too
- For several at once, give `orgItems(org, 'person')` to a [`MultiSelect`](./choosing.md)
- With thousands of people on a server, take a [`ComboBox`](./choosing.md) with `onSearch`, and make its items with `orgItems` out of what was found

<!-- props: OrgSelect -->

## Switch between organizations (OrgSwitcher) {#switch-between-organizations}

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
members with invitations, roles, and the departments with their people. The files are in `apps/catalog/stories/screens/organization`.
