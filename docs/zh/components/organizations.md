# 组织（Organizations）

除 `@najimu/ui` 外，本页的代码还需要 `@najimu/organization`。请看[软件包](../install.md#packages)。

这些是管理组织的页面所用的组件：组织里有谁、每个人能做什么、有哪些团队。数据由应用保存并传入，组件负责显示，并告诉应用用户想更改什么。

**组件不提供任何保护。** 隐藏按钮并不能阻止别人发送它背后的请求。服务器必须在每次请求时检查用户的角色。

## 成员 {#members}

`MemberList` 显示每个成员的角色和其他操作的菜单。在手机上，角色和菜单会移到名字下方。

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

- 对只能查看的人，不要传入 `onRole` 和 `actions`
- `keepOne` 指定必须始终有人担任的角色。最后一个拥有它的有效成员会保留该角色，该行会说明原因。`actions` 也会通过 `isLast` 得知，这样菜单就不会提供移除操作
- 带 `disabled` 的角色不能授予新的人。如果只是某个成员不能更改，请在成员的 `fixed` 中写明原因
- `inactive` 让该行变淡，用于已停用的人等。请在 `badge` 中放一个 `Badge`，同时用文字说明
- 有数千名成员时请分批加载：`onLoadMore` 与 [`List`](./data.md) 相同，`onSearch` 把查找交给服务器。这时列表并不知道所有成员，`keepOne` 不起作用，请由应用给最后一个所有者加上 `fixed`

要一次选择多个成员，或按列排序，请使用 [`DataTable`](./data.md)。

<!-- props: MemberList Member Role MemberSearch -->

## 邀请他人 {#invite-people}

`InviteForm` 可以一次输入多个地址，可以键入，也可以从邮件或表格中粘贴。所有人得到同一个角色。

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

- 请在 `onInvite` 中、开始等待之前设置 `busy`。结束后表单会清空，有 `error` 时已输入的内容会保留
- 请省略 `defaultRole`，或使用权限最少的角色，以免失误增加管理员
- `check` 可以附上原因拒绝某个地址，例如对方已经是成员
- 格式正确的地址仍然可能是错的，只有邮件送达才能确认

输入地址的是 `EmailsField`。它也可以单独放在 [`FormField`](../forms.md) 中使用；加上 `name`，不保存任何状态就能在表单中使用。

<!-- props: InviteForm Invite EmailsField -->

## 待回复的邀请 {#open-invitations}

`InvitationList` 列出还没有人回复的邀请。过了 `expires`，邀请会显示已过期。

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

撤回邀请时，必须让邮件中的链接失效，这只有服务器能做到。在自己的应用中请省略 `now`：列表会使用浏览器的时钟，并自动更新。

<!-- props: InvitationList Invitation -->

## 每个角色能做什么 {#what-each-role-may-do}

`PermissionTable` 中，每个权限一行，每个角色一列。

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

- `needs` 把权限联系起来：能编辑的人必须能查看。允许编辑会同时允许查看，取消查看会同时取消编辑，屏幕阅读器会读出一起更改的内容
- 带 `fixed` 的角色不能更改，例如可以做任何操作的所有者
- `readOnly` 用标记代替复选框
- 请用 [`UnsavedBar`](../screens/settings.md#a-row-for-each-setting) 一起保存更改。逐个保存时，改到一半可能会让某些人无法进入

<!-- props: PermissionTable Permission PermissionRole PermissionChange -->

## 团队 {#teams}

`OrgChart` 显示哪个团队属于哪个团队、由谁负责、有多少人。按团队下方的数字，可以展开或收起其中的团队。横向放不下时会纵向排列；加上 `outline`，在任何宽度下都纵向排列。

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

这个图不能用拖动来移动团队。在大图中，目标位置会远在窗口之外，而且不是每个人都能拖动。请让用户先选择团队，再用 [`Dialog`](./overlays.md) 中的 [`TreeSelect`](./choosing.md) 选择新的位置。下面的示例就是这样做的。

<!-- props: OrgChart OrgUnit -->

## 切换组织 {#switch-between-organizations}

`OrgSwitcher` 显示当前组织，按下后打开其他组织的列表。请把它作为 [`AppLayout`](./layout.md) 的 `title`，放在顶栏的开头。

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

选择了其他组织后，请重新加载所有内容，并丢弃还没有返回的请求：迟到的响应不能让一个组织的数据出现在另一个组织中。

<!-- props: OrgSwitcher Organization -->

## 可以复制的完整页面 {#whole-screens-to-copy}

目录中的
[Examples / Manage an organization](https://aozame-io.github.io/najimu/catalog/?path=/story/examples-manage-an-organization--people)
有组合好的页面：成员与邀请、角色，以及可以移动的团队。文件在 `packages/catalog/stories/organization` 中。

<!-- translated from: 59a908bfe119 -->
