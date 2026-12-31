# 导航（Navigation）

所有链接都是真正的 `<a href>` 元素，所以可以在新标签页中打开，也能与任何路由库配合。把路由库中切换页面的函数传给 `UiProvider`，所有链接就都不会重新加载页面：

```tsx nocheck
<UiProvider navigate={router.push}>
```

指向其他网站、在新标签页中打开或带有 `rel="external"` 的链接仍由浏览器处理。Next.js 中的写法见 [Next.js 页面](../frameworks/nextjs.md)。

## 链接 {#links}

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

## 应用的页面（NavList） {#the-pages-of-an-app}

`NavList` 显示各个页面，页面之下还可以有页面。请用 `current` 标记当前打开的页面。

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

如果内容之前有菜单，请在页面最前面放 `<SkipLink to="content">Skip to content</SkipLink>`，并在 `<main>` 上写 `id="content"`。它只在使用键盘时可见。

位置较窄时，加上 `compact` 就只显示图标。标题仍是图标的名称和提示，下一级的页面不显示。在会收起页面列表的
[`AppLayout`](./layout.md#a-side-panel-at-the-end) 中，它会自动变成这种形式。

`count` 在页面旁显示数量，例如未读消息；`countLabel` 是供屏幕阅读器读出的文字：`3 unread messages`。`BottomNav` 的项目也可以这样使用。

点一下这个示例，再按 Tab 键就能看到它：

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

## 侧边栏 {#a-sidebar}

`Sidebar` 把页面列表与始终留在它周围的内容放在一起：上方是名称和搜索，最下方是账号，只有页面列表会滚动。请把它传给
[`AppLayout`](./layout.md#the-page-around-an-app) 的 `nav`，或放在自己的布局中，这时高度与所在的位置相同。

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

- 加上 `search`，只留下与搜索词相符的页面。上级名称和 `keywords` 也会参与搜索。按 Escape 清空搜索框，列表回到原来的位置
- 加上 `collapsible`，下面有页面的项就能展开和收起。上下方向键移动，左右方向键展开和收起。通往当前页面的各级会自动展开
- 带有 `section` 的项是小标题，最初是展开的。有 `id` 而没有 `href` 的项是文件夹，最初是收起的
- `mark` 在行尾显示内容，例如结果图标。`actions` 放置 `Menu` 等按钮，使用鼠标时只在指向的那一行显示
- 加上 `remember`，浏览器会记住展开和收起的状态。要自己保存时，请传入 `expanded` 和 `onExpand`

<!-- props: Sidebar -->

## 当前位置（Breadcrumbs） {#where-the-page-is}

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

层级多于 `max` 时，中间的层级会折叠成一个列出它们的按钮：`max={3}` 会显示最上层、按钮和最后两级。

<!-- props: Breadcrumbs -->

## 长列表的分页（Pagination） {#pages-of-a-long-list}

`href` 生成每一页的地址，所以链接在 JavaScript 加载之前就能使用。传入 `onChange` 后，由应用自己切换页面。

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

页码不在地址中时，请省略 `href`。这时各页是按钮，`onChange` 必填。

Next.js 的服务器组件不能传递函数，请写成 `href="?page={page}"`。

<!-- props: Pagination -->

## 步骤 {#steps}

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

- `description` 在标题下方显示简短说明，例如已填写的内容
- `error` 说明该步骤需要改正什么，此时编号会换成警告图标
- 通过每个步骤的 `href` 或整体的 `onSelect`，可以返回已完成或有错误的步骤。尚未到达的步骤不能按

<!-- props: Steps Step -->

## 同一页面的不同视图（Tabs） {#views-of-one-page}

`Tabs` 的 `id` 与 `TabPanel` 的 `tabs` 相同，这样视图就与它的标签关联起来：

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

如果每个视图都应该有自己的地址，那它们就是页面，请使用 `NavList`。

带有 `disabled: true` 的项目仍在这一行中，但不能选择，方向键会跳过它。

加上 `vertical` 后，标签在内容旁边纵向排列。用上下方向键移动，屏幕阅读器也会读出是纵向的。手机上旁边的空间不够，请不要使用 `vertical`。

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

`TabList` 和 `Tab` 是标签栏和单个标签，用于 `Tabs` 的 props 做不到的情况，例如在标签中放自定义内容。选中哪一个以及面板由应用自己处理：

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

## 已打开的文件（DocumentTabs） {#files-that-are-open}

`DocumentTabs` 用标签页列出用户打开的内容，例如编辑器中的文件、笔记本中的页面。每个标签页都可以关闭，也可以调整顺序。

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

- 带有 `unsaved` 的标签页会显示一个圆点。`onClose` 本身不会关闭标签页：如有未保存的内容，请在这里先询问用户
- `onClose` 的 `next` 是关闭之后应选中的标签页
- 宽度不够时，这一行可以横向滚动

| 操作方式   | 选择     | 移动                        | 关闭              |
| ---------- | -------- | --------------------------- | ----------------- |
| 鼠标       | 点击     | 拖动                        | 叉号、滚轮按键    |
| 手指       | 点按     | 长按标签页后拖动            | 叉号              |
| 键盘       | 左右箭头 | <kbd>Shift</kbd> 加左右箭头 | <kbd>Delete</kbd> |
| 末尾的菜单 |          | 前移、后移、移到其他位置    | 关闭              |

如果有多行标签页，例如编辑器分栏时，请不要传入 `onOrder`，而是把它们全部放进同一个 `DragArea`。标签页在本行内移动，或移到另一行时，都会调用 `onMove`。移到另一行时，`from.list` 与 `to.list` 不同。给 `dropPlace` 使用与该行相同的 `id`，在标签页下方的内容上松开时，也会放入该行。像下面这样传入 `canDrop`，同一行的标签页在下方松开时仍留在行内。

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

标签页也可以移到其他窗口，参见[拖放](./drag-and-drop.md#other-windows)。

<!-- props: DocumentTabs DocumentTab -->

## 展开和收起（Accordion、Disclosure） {#open-and-close}

`Disclosure` 隐藏只有部分读者需要的细节。`Accordion` 把几个放在一起。使用相同的 `name` 时，浏览器只让其中一个保持打开。两者都不需要 JavaScript。读者打开或关闭时会调用 `onToggle`。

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
