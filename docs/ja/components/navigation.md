# ナビゲーション（Navigation）

リンクはどれも本物の `<a href>` です。新しいタブで開けますし、どのルーターとも使えます。ルーターのページを変える関数を `UiProvider` に渡すと、
どのリンクも、ページを読み込み直さずに移動します。

```tsx nocheck
<UiProvider navigate={router.push}>
```

ほかのサイトや新しいタブへのリンクと、`rel="external"` の付いたリンクはブラウザーに任せます。Next.js での書き方は[インストール](../install.md#nextjs-and-server-components)にあります。

## リンク {#links}

```tsx file=src/Links.tsx live
import { Link, Stack } from '@najimu/ui/react';

export default function Links() {
  return (
    <Stack>
      <p>
        Read the <Link href="#terms">terms</Link> before you order.
      </p>
      <Link href="https://aozame-io.github.io/najimu/" target="_blank">
        Najimu (new tab)
      </Link>
    </Stack>
  );
}
```

<!-- props: Link -->

## アプリのページ {#the-pages-of-an-app}

`NavList` はページへのリンクを並べ、ページの下に別のページを置くこともできます。開いているページには `current` を付けます。

```tsx file=src/MainMenu.tsx live
import { FileTextIcon, SettingsIcon } from '@najimu/icons/react';
import { NavList } from '@najimu/ui/react';

export default function MainMenu() {
  return (
    <NavList
      label="Main menu"
      items={[
        { title: 'Orders', href: '#orders', icon: <FileTextIcon />, current: true },
        {
          title: 'Settings',
          href: '#settings',
          icon: <SettingsIcon />,
          items: [
            { title: 'Shop', href: '#settings-shop' },
            { title: 'Members', href: '#settings-members' },
          ],
        },
      ]}
    />
  );
}
```

本文の前にメニューがあるなら、ページの先頭に `<SkipLink to="content">Skip to content</SkipLink>` を置き、`<main>` に `id="content"` を付けます。
このリンクは、キーボードで操作しているときだけ見えます。

場所が狭いときは、`compact` を付けるとアイコンだけになります。題はアイコンの名前とツールチップに残り、下の階層のページは出ません。
ページを畳む [`AppLayout`](./layout.md#a-side-panel-at-the-end) の中では自動でこの形になります。

`count` で、未読のメッセージなどの数をページの横に出せます。`countLabel` は、読み上げで使う言葉です: `3 unread messages`。`BottomNav` の項目にも、同じように渡せます。

<!-- props: NavList NavItem SkipLink -->

## 今いる場所 {#where-the-page-is}

```tsx file=src/Crumbs.tsx live
import { Breadcrumbs } from '@najimu/ui/react';

export default function Crumbs() {
  return (
    <Breadcrumbs
      label="Breadcrumbs"
      items={[
        { title: 'Shop', href: '#shop' },
        { title: 'Orders', href: '#orders' },
        { title: 'Order 1042' },
      ]}
    />
  );
}
```

階層が `max` より多いと、途中の階層は一覧を出すボタンにたたまれます。`max={3}` なら、一番上とボタンと最後の 2 つが出ます。

<!-- props: Breadcrumbs -->

## 長い一覧のページ送り {#pages-of-a-long-list}

`href` でページごとのアドレスを作るので、JavaScript が読み込まれる前からリンクが使えます。`onChange` を渡すと、アプリが自分でページを切り替えます。

```tsx file=src/Pages.tsx live
import { Pagination } from '@najimu/ui/react';
import { useState } from 'react';

export default function Pages() {
  const [page, setPage] = useState(4);
  return (
    <Pagination
      label="Pages"
      page={page}
      count={12}
      href={(to) => `?page=${to}`}
      onChange={setPage}
    />
  );
}
```

Next.js のサーバーコンポーネントからは関数を渡せないので、`href="?page={page}"` と書きます。

<!-- props: Pagination -->

## 手順 {#steps}

```tsx file=src/Checkout.tsx live
import { Steps } from '@najimu/ui/react';

export default function Checkout() {
  return (
    <Steps
      label="Checkout"
      current="pay"
      items={[
        { id: 'address', title: 'Address' },
        { id: 'pay', title: 'Payment' },
        { id: 'check', title: 'Check' },
      ]}
    />
  );
}
```

- `description` は、入力した内容のような短い補足を題名の下に出します
- `error` は、その手順で直すことを伝えます。番号の代わりに注意のアイコンが出ます
- それぞれの `href` か、全体の `onSelect` で、済んだ手順やエラーのある手順に戻れます。まだ来ていない手順は押せません

<!-- props: Steps Step -->

## 1 ページの中の切り替え {#views-of-one-page}

`Tabs` の `id` と `TabPanel` の `tabs` を同じにすると、中身とタブが結び付きます。

```tsx file=src/OrderTabs.tsx live
import { Stack, TabPanel, Tabs } from '@najimu/ui/react';
import { useState } from 'react';

const VIEWS = [
  { id: 'items', title: 'Items' },
  { id: 'history', title: 'History' },
] as const;

export default function OrderTabs() {
  const [view, setView] = useState<'items' | 'history'>('items');
  return (
    <Stack>
      <Tabs id="order" label="Order" items={VIEWS} selected={view} onSelect={setView} />
      <TabPanel tabs="order" selected={view}>
        {view === 'items' ? 'Two coffees and a cake' : 'Ordered on December 22'}
      </TabPanel>
    </Stack>
  );
}
```

それぞれに別のアドレスが要るなら、それはページです。`NavList` を使ってください。

`disabled: true` の項目は並びに残りますが、選べません。矢印キーはその項目を飛ばします。

<!-- props: Tabs TabPanel -->

## 開閉 {#open-and-close}

`Disclosure` は、読みたい人だけが読む詳しい説明を隠します。`Accordion` は `Disclosure` を並べます。`name` を同じにすると、開くのは 1 つだけになります。
どちらも JavaScript が無くても動きます。

```tsx file=src/Questions.tsx live
import { Accordion, Disclosure } from '@najimu/ui/react';

export default function Questions() {
  return (
    <Accordion>
      <Disclosure title="When will it arrive?" name="questions" open>
        In 2 to 3 days.
      </Disclosure>
      <Disclosure title="Can I send it back?" name="questions">
        Yes, within 30 days.
      </Disclosure>
    </Accordion>
  );
}
```

<!-- props: Disclosure -->

<!-- translated from: cfca58789dde -->
