# 組織（Organizations）

このページのコードには、`@najimu/ui` のほかに `@najimu/organization` も要ります。[パッケージ](../install.md#packages)を見てください。

組織を管理する画面の部品です。誰がいるか、それぞれ何ができるか、どんなチームがあるかを見せて、変えられるようにします。データはアプリが持ち、部品に渡します。
部品はそれを見せ、使う人が何を変えたいかをアプリに伝えます。

**部品は何も守りません。** ボタンを隠しても、その先のリクエストは誰でも送れます。使う人の役割は、サーバーがリクエストのたびに確かめてください。

## メンバー {#members}

`MemberList` は、メンバーごとに役割と、ほかの操作のメニューを見せます。スマートフォンでは、役割とメニューが名前の下に来ます。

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

- 見るだけの人には、`onRole` と `actions` を渡しません
- `keepOne` には、必ず誰かが持つ役割を書きます。その役割を持つ有効なメンバーが 1 人だけになると、役割を変えられなくなり、理由が行に出ます。`actions` には `isLast` で
  同じことが伝わるので、外す操作をメニューに出さずに済みます
- `disabled` の役割は、新しく付けられません。特定のメンバーだけ変えられないときは、メンバーの `fixed` に理由を書きます
- `inactive` は、停止中の人などの行を薄くします。`badge` に `Badge` を入れて、言葉でも伝えてください
- 何千人もいるなら、少しずつ読み込みます。`onLoadMore` は [`List`](./data.md) と同じで、`onSearch` は探すのをサーバーに任せます。このとき一覧は全員を知らないので
  `keepOne` は効きません。最後のオーナーには、アプリが `fixed` を付けてください

何人も一度に選んだり、列で並べ替えたりするなら、[`DataTable`](./data.md) を使います。

<!-- props: MemberList Member Role MemberSearch -->

## 人を招待する {#invite-people}

`InviteForm` には、アドレスをいくつもまとめて入れられます。打っても、メールや表から貼り付けても入ります。役割は全員に同じものを付けます。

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

- `busy` は `onInvite` の中で、何かを待つ前に true にします。終わるとフォームは空に戻り、`error` があれば書いたものが残ります
- `defaultRole` は省くか、できることが一番少ない役割にします。うっかり管理者を増やさないためです
- `check` は、もうメンバーの人などを、理由を付けて断ります
- 形が正しいアドレスでも、間違っていることはあります。わかるのはメールが届いたときだけです

アドレスの欄は `EmailsField` です。[`FormField`](../forms.md) に入れて単独でも使えます。`name` を付ければ、状態を持たずにフォームで使えます。

<!-- props: InviteForm Invite EmailsField -->

## 返事待ちの招待 {#open-invitations}

`InvitationList` は、まだ返事の無い招待を並べます。`expires` を過ぎた招待には「期限切れ」と出ます。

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

招待を取り消したら、メールの中のリンクも使えなくしてください。これはサーバーにしかできません。自分のアプリでは `now` を省きます。そうするとブラウザーの時計を使い、
表示も自動で進みます。

<!-- props: InvitationList Invitation -->

## 役割ごとにできること {#what-each-role-may-do}

`PermissionTable` は、権限を行に、役割を列に並べます。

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

- `needs` は権限どうしをつなぎます。編集できる人は、見ることもできなければなりません。編集を許可すると閲覧も付き、閲覧を外すと編集も外れます。一緒に変わったものは、
  スクリーンリーダーにも伝わります
- `fixed` の役割は変えられません。何でもできるオーナーなどに使います
- `readOnly` にすると、チェックボックスの代わりに印が出ます
- 変更は [`UnsavedBar`](../screens/settings.md#a-row-for-each-setting) でまとめて保存します。1 つずつ保存すると、変えている途中で誰かが入れなくなることがあります

<!-- props: PermissionTable Permission PermissionRole PermissionChange -->

## チーム {#teams}

`OrgChart` は、どのチームがどこに入っているか、誰が率いているか、何人いるかを見せます。チームの下の数字を押すと、中のチームが開いたり閉じたりします。
横に並べる場所が無ければ縦に並びます。`outline` を付けると、どの幅でも縦になります。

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

ドラッグでチームを移す機能はありません。大きな図では、移す先が画面のずっと外にあり、ドラッグできない人もいるからです。チームを選んでから、[`Dialog`](./overlays.md) の中の
[`TreeSelect`](./choosing.md) で移動先を選んでもらいます。下の見本もこの作りです。

<!-- props: OrgChart OrgUnit -->

## 組織を切り替える {#switch-between-organizations}

`OrgSwitcher` は開いている組織を見せ、押すとほかの組織の一覧を開きます。[`AppLayout`](./layout.md) の `title` に渡して、バーの先頭に置きます。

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

別の組織が選ばれたら、すべてを読み込み直し、まだ届いていない返事は捨ててください。遅れて届いた返事で、前の組織のデータが新しい組織の画面に出ないようにするためです。

<!-- props: OrgSwitcher Organization -->

## 写して使える画面 {#whole-screens-to-copy}

カタログの
[Examples / Manage an organization](https://aozame-io.github.io/najimu/catalog/?path=/story/examples-manage-an-organization--people)
に、組み上げた画面があります。メンバーと招待、役割、移動できるチームの 3 つです。ソースは `packages/catalog/stories/organization` にあります。

<!-- translated from: 59a908bfe119 -->
