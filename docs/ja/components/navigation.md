# ナビゲーション（Navigation）

リンクはどれも本物の `<a href>` です。新しいタブで開けますし、どのルーターとも使えます。ルーターのページを変える関数を `UiProvider` に渡すと、
どのリンクも、ページを読み込み直さずに移動します。

```tsx nocheck
<UiProvider navigate={router.push}>
```

ほかのサイトや新しいタブへのリンクと、`rel="external"` の付いたリンクはブラウザーに任せます。Next.js での書き方は[Next.js のページ](../frameworks/nextjs.md)にあります。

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

## アプリのページ（NavList） {#the-pages-of-an-app}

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

次の見本の中をクリックしてから Tab キーを押すと、出てきます。

```tsx file=src/Skip.tsx live=140
import { Link, SkipLink } from '@najimu/ui/react';

export default function Skip() {
  return (
    <>
      <SkipLink to="content">Skip to content</SkipLink>
      <nav aria-label="Pages">
        <Link href="#orders">Orders</Link> <Link href="#members">Members</Link>
      </nav>
      <main id="content">
        <p>The content of the page.</p>
      </main>
    </>
  );
}
```

<!-- props: NavList NavItem SkipLink -->

## サイドバー {#a-sidebar}

`Sidebar` は、ページの一覧と、その周りに残るものをまとめます。上に名前と検索、一番下にアカウントを置けて、スクロールするのはページの一覧だけです。
[`AppLayout`](./layout.md#the-page-around-an-app) の `nav` に渡します。自分で作った枠の中に置くと、その場所と同じ高さになります。

```tsx file=src/ShopSidebar.tsx live
import { FileTextIcon, FolderIcon, HomeIcon } from '@najimu/icons/react';
import { Badge, NavList, Sidebar } from '@najimu/ui/react';

export default function ShopSidebar() {
  return (
    <div style={{ width: 260, height: 400 }}>
      <Sidebar title="Coffee shop" search searchLabel="Find a page" searchKey="/" footer="Mia">
        <NavList
          label="Pages"
          collapsible
          remember="coffee-shop"
          items={[
            { title: 'Overview', href: '#overview', icon: <HomeIcon />, current: true },
            {
              section: true,
              id: 'office',
              title: 'Office',
              items: [
                {
                  id: 'reports',
                  title: 'Reports',
                  icon: <FolderIcon />,
                  items: [
                    {
                      title: 'Sales',
                      href: '#sales',
                      icon: <FileTextIcon />,
                      mark: <Badge>New</Badge>,
                    },
                    { title: 'Taxes', href: '#taxes', icon: <FileTextIcon />, keywords: 'money' },
                  ],
                },
              ],
            },
          ]}
        />
      </Sidebar>
    </div>
  );
}
```

- `search` を付けると、言葉に合うページだけが残ります。上の階層の名前と `keywords` も探します。Escape で欄が空になり、一覧は元の位置に戻ります
- `collapsible` を付けると、下にページのある項目を開閉できます。矢印キーの上下で動き、左右で開閉します。開いているページまでの道は自動で開きます
- `section` の付いた項目は小さい見出しで、最初は開いています。`href` が無く `id` のある項目はフォルダで、最初は閉じています
- `mark` で、結果のアイコンなどを行の終わりに出せます。`actions` には `Menu` などのボタンを置けます。マウスでは、乗せた行にだけ出ます
- `remember` を付けると、開閉をブラウザーが覚えます。自分で持つなら、`expanded` と `onExpand` を渡します

<!-- props: Sidebar -->

## 今いる場所（Breadcrumbs） {#where-the-page-is}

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

## 長い一覧のページ送り（Pagination） {#pages-of-a-long-list}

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

ページがアドレスに入らない所では、`href` を省きます。ページはボタンになり、`onChange` が必須です。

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

## 1 ページの中の切り替え（Tabs） {#views-of-one-page}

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

`vertical` を付けると、タブは中身の横に縦に並びます。上下の矢印キーで動き、縦の並びであることは読み上げでも伝わります。スマホでは横に中身を置く幅が足りないので、`vertical` を外してください。

```tsx file=src/SideTabs.tsx live
import { Stack, TabPanel, Tabs } from '@najimu/ui/react';
import { useState } from 'react';

const PARTS = [
  { id: 'general', title: 'General' },
  { id: 'opening', title: 'Opening hours' },
  { id: 'payment', title: 'Payment' },
] as const;

type Part = (typeof PARTS)[number]['id'];

export default function SideTabs() {
  const [part, setPart] = useState<Part>('general');
  return (
    <Stack row align="start" gap="l" style={{ alignItems: 'flex-start' }}>
      <Tabs vertical id="shop" label="Shop" items={PARTS} selected={part} onSelect={setPart} />
      <TabPanel tabs="shop" selected={part}>
        {PARTS.find(({ id }) => id === part)?.title}
      </TabPanel>
    </Stack>
  );
}
```

<!-- props: Tabs TabPanel -->

`TabList` と `Tab` は、タブの並びと 1 つのタブです。タブの中に自分で描いたものを入れるときなど、`Tabs` の props では足りないときに使います。どれを選んでいるかとパネルは、アプリが受け持ちます。

```tsx file=src/OwnTabs.tsx live
import { Badge, Stack, Tab, TabList } from '@najimu/ui/react';
import { useState } from 'react';

const COUNTS = { open: 7, closed: 24 };

export default function OwnTabs() {
  const [view, setView] = useState<'open' | 'closed'>('open');
  return (
    <Stack>
      <TabList aria-label="Orders">
        {(['open', 'closed'] as const).map((id) => (
          <Tab
            key={id}
            id={`orders-${id}`}
            aria-controls="orders-panel"
            selected={view === id}
            onClick={() => setView(id)}
          >
            {id === 'open' ? 'Open' : 'Closed'} <Badge>{COUNTS[id]}</Badge>
          </Tab>
        ))}
      </TabList>
      <div id="orders-panel" role="tabpanel" aria-labelledby={`orders-${view}`}>
        {COUNTS[view]} {view} orders
      </div>
    </Stack>
  );
}
```

<!-- props: TabList Tab -->

## 開いているファイル（DocumentTabs） {#files-that-are-open}

`DocumentTabs` は、エディターのファイルやノートのページなど、使う人が開いたものをタブで並べます。タブは 1 つずつ閉じられ、並べ替えもできます。

```tsx file=src/OpenFiles.tsx live
import { DocumentTabs, Stack, TabPanel } from '@najimu/ui/react';
import { useState } from 'react';

const FILES = [
  { id: 'main', title: 'main.ts' },
  { id: 'style', title: 'style.css', unsaved: true },
  { id: 'notes', title: 'notes.md' },
];

export default function OpenFiles() {
  const [files, setFiles] = useState(FILES);
  const [open, setOpen] = useState<string | undefined>('main');
  return (
    <Stack>
      <DocumentTabs
        id="files"
        label="Open files"
        items={files}
        selected={open}
        onSelect={setOpen}
        onOrder={setFiles}
        onClose={(id, next) => {
          setFiles(files.filter((file) => file.id !== id));
          setOpen(next);
        }}
      />
      {open === undefined ? (
        'No file is open'
      ) : (
        <TabPanel tabs="files" selected={open}>
          {files.find(({ id }) => id === open)?.title}
        </TabPanel>
      )}
    </Stack>
  );
}
```

- `unsaved` を付けたタブには点が付きます。`onClose` が呼ばれただけではタブは閉じません。保存していないものがあれば、ここで確認してください
- `onClose` の `next` は、閉じたあとに選ぶタブです
- 幅が足りないときは、横にスクロールします

| 操作の方法     | 選ぶ       | 動かす                           | 閉じる              |
| -------------- | ---------- | -------------------------------- | ------------------- |
| マウス         | 押す       | ドラッグする                     | ×、ホイールのボタン |
| 指             | タップする | タブを長押ししてからドラッグする | ×                   |
| キーボード     | 左右の矢印 | <kbd>Shift</kbd> と左右の矢印    | <kbd>Delete</kbd>   |
| 右端のメニュー |            | 前へ、後ろへ、ほかの場所へ       | 閉じる              |

エディターの画面を分割するときのように、タブの列がいくつもあるときは、`onOrder` を渡さず、全部を 1 つの `DragArea` に入れます。同じ列の中で動いたときも、別の列へ移ったときも `onMove` が呼ばれます。別の列へ移ったときは、`from.list` と `to.list` が違います。列と同じ `id` の `dropPlace` を付けると、タブの下の表示の上で放しても、その列に入ります。次の `canDrop` を渡すと、同じ列のタブは下で放しても列の中に残ります。

```tsx nocheck
<DragArea
  onMove={({ ids, to }) => setPanes(moveBetween(panes, { ids, to }))}
  onDrop={({ ids, onto }) =>
    setPanes(moveBetween(panes, { ids, to: { list: onto, index: Infinity } }))
  }
  canDrop={(ids, to) => !panes[to]?.some(({ id }) => ids.includes(id))}
>
  <section {...dropPlace('left', 'Left')}>
    <DocumentTabs id="left" label="Left" items={panes.left} {...left} />
  </section>
  <section {...dropPlace('right', 'Right')}>
    <DocumentTabs id="right" label="Right" items={panes.right} {...right} />
  </section>
</DragArea>
```

タブは別のウィンドウへも移せます。[ドラッグ&ドロップ](./drag-and-drop.md#other-windows)で説明します。

<!-- props: DocumentTabs DocumentTab -->

## 開閉（Accordion、Disclosure） {#open-and-close}

`Disclosure` は、読みたい人だけが読む詳しい説明を隠します。`Accordion` は `Disclosure` を並べます。`name` を同じにすると、開くのは 1 つだけになります。読む人が開け閉めすると `onToggle` が呼ばれます。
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

<!-- props: Disclosure Accordion -->

<!-- translated from: 2616824b4ea9 -->
