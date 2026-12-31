# Navigation

All links are real `<a href>` elements, so they open in a new tab and work with any router. Give `UiProvider` the function that changes
the page in your router, and no link loads the page anew:

```tsx nocheck
<UiProvider navigate={router.push}>
```

Links to other sites, to a new tab or with `rel="external"` stay with the browser. For Next.js, see [its page](../frameworks/nextjs.md).

## Links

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

## The pages of an app (NavList) {#the-pages-of-an-app}

`NavList` shows them, with pages below pages. Mark the open one with `current`.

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

With a menu before the content, put `<SkipLink to="content">Skip to content</SkipLink>` first on the page, and `id="content"` on the `<main>`.
It is only seen with the keyboard.

Where there is little room, `compact` shows only the icons. The titles stay as the names and the tooltips of the icons, and the pages
below others are left out. An [`AppLayout`](./layout.md#a-side-panel-at-the-end) that folds its pages does this by itself.

`count` puts a number beside a page, such as unread messages, and `countLabel` says it in words to screen readers: `3 unread messages`. The items of a
`BottomNav` have both too.

Click into this one and press Tab to see it:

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

## A sidebar

`Sidebar` holds the pages with what stays around them: the name on top, a search, the account at the bottom. Only the pages scroll. Give it to
the `nav` of an [`AppLayout`](./layout.md#the-page-around-an-app), or put it in a layout of your own, where it is as high as its place.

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

- `search` leaves only the pages that fit. The names above a page count too, and so do its `keywords`. Escape empties the field, and the list is where it was
- With `collapsible` what has pages below it opens and closes. The arrow keys go up and down, and to the side they open and close. The way to the page that is shown opens by itself
- An item with `section` is a small heading, and is open at first. One with an `id` and no `href` is a folder, and is closed at first
- `mark` puts something at the end of a row, such as how it went. `actions` puts buttons there, such as a `Menu`, which a mouse sees on the row it is over
- `remember` keeps in the browser what was opened and closed. To keep it yourself, give `expanded` and `onExpand`

<!-- props: Sidebar -->

## Where the page is (Breadcrumbs) {#where-the-page-is}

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

With more levels than `max`, those in the middle fold into a button that lists them: `max={3}` shows the top, the button and the last two.

<!-- props: Breadcrumbs -->

## Pages of a long list (Pagination) {#pages-of-a-long-list}

`href` makes the address of each page, so the links work before your JavaScript does. With `onChange`, your app
changes the page itself.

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

Where the page is not in the address, leave `href` out. The pages are buttons then, and `onChange` is needed.

A server component of Next.js cannot give a function: write `href="?page={page}"` there.

<!-- props: Pagination -->

## Steps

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

- `description` says a little more below the title, such as what was entered
- `error` says what has to be put right in a step. It then has a warning in place of its number
- An `href` in each step, or `onSelect` on all, leads back to the steps that are behind or have an error. Steps that are still to come cannot be pressed

<!-- props: Steps Step -->

## Views of one page (Tabs) {#views-of-one-page}

The `id` of `Tabs` and the `tabs` of `TabPanel` are the same. That ties the view to its tab:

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

If each view should have an address of its own, they are pages: use a `NavList`.

An item with `disabled: true` stays in the row, but cannot be chosen, and the arrow keys pass it.

With `vertical` the tabs are one below the other, at the side of the view. The up and down arrows go through them, and screen readers say so. On a phone there is little room beside them: leave `vertical` out there.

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

`TabList` and `Tab` are the row and one tab, for what `Tabs` has no prop for, such as something of your own in a tab. Which one is selected, and the panel, are then yours:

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

## Files that are open (DocumentTabs) {#files-that-are-open}

`DocumentTabs` has what the user opened: the files of an editor, the pages of a notebook. Each tab can be closed and put in another place.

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

- `unsaved` marks a tab with a dot. `onClose` closes nothing by itself: ask there before something is lost
- `next` in `onClose` is the tab to select then
- Without room, the row scrolls

| With                | Select      | Move                         | Close                       |
| ------------------- | ----------- | ---------------------------- | --------------------------- |
| A mouse             | Press       | Drag                         | The cross, the wheel button |
| A finger            | Tap         | Rest on the tab, then drag   | The cross                   |
| The keys            | Left, right | <kbd>Shift</kbd> and those   | <kbd>Delete</kbd>           |
| The menu at the end |             | Earlier, later, other places | Close                       |

For several rows, as in an editor that is split, leave out `onOrder` and put them in one `DragArea`. `onMove` then hears of a tab that
moves in its row, and of one that comes to another: `from.list` and `to.list` differ. A `dropPlace` with the `id` of the row takes
tabs that are let go on the view below it. With `canDrop` as here, one from the same row stays in the row:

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

Tabs can also go to other windows: see [Drag and drop](./drag-and-drop.md#other-windows).

<!-- props: DocumentTabs DocumentTab -->

## Open and close (Accordion, Disclosure) {#open-and-close}

`Disclosure` hides details that only some readers want. `Accordion` puts several of them together. With the same
`name`, the browser keeps only one of them open. Both work without JavaScript. `onToggle` says when the reader opens or closes one.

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
