# Layout

## The page around an app

`AppLayout` goes around the whole app, once, inside `UiProvider`. It brings the background, the text, a bar on top and the pages at the
side, so an app can start without any CSS.

```tsx file=src/Shop.tsx live
import { AppLayout, Button, Heading, NavList, Stack } from '@najimu/ui/react';

const PAGES = [
  { title: 'Orders', href: '#orders', current: true },
  { title: 'Products', href: '#products' },
  { title: 'Settings', href: '#settings' },
];

export default function Shop() {
  return (
    <AppLayout
      title="Coffee shop"
      actions={<Button size="s">Sign out</Button>}
      nav={<NavList label="Pages" items={PAGES} />}
    >
      <Stack>
        <Heading level={1}>Orders</Heading>
        <p>Nothing to send today.</p>
      </Stack>
    </AppLayout>
  );
}
```

- In a narrow window the pages move behind a menu button. Following a link closes the menu
- Your content is in `<main>`. The first press of Tab offers a link that skips to it
- `width="s"` and `center` put one small thing in the middle, such as a form to sign in. Leave `title`, `actions` and `nav` out, and there is no bar
- On paper there is only the content, as wide as the sheet: the bar, the pages, `aside` and `tabs` are not printed
- For phones, `tabs` takes a bar of the main pages for the bottom, and `back` a link to the level above; see [Phones and tablets](../phones.md#the-main-pages-at-the-bottom)

### A side panel at the end

`aside` puts a second side beside the content, at the end of the window: the details of the row that is chosen, settings, the headings
of the page, a chat. `asideLabel` says what it is, for its button and for screen readers.

```tsx file=src/Orders.tsx live
import { AppLayout, Button, Heading, NavList, Stack } from '@najimu/ui/react';

const PAGES = [
  { title: 'Orders', href: '#orders', current: true },
  { title: 'Products', href: '#products' },
];

export default function Orders() {
  return (
    <AppLayout
      title="Coffee shop"
      nav={<NavList label="Pages" items={PAGES} />}
      aside={
        <Stack>
          <Heading level={2}>Order 1042</Heading>
          <p>Two bags of the house blend.</p>
          <Button>Print the label</Button>
        </Stack>
      }
      asideLabel="Details"
      asideResizable
    >
      <Heading level={1}>Orders</Heading>
    </AppLayout>
  );
}
```

- A button at the end of the bar closes the panel and opens it again. While it is closed, the content has its room
- With `asideResizable` the edge of the panel can be dragged, from 240px to 640px. With the keys: Tab to the edge, then the arrow keys, Home and End
- In a narrow window the panel is in a `Drawer` that the same button opens, and it is closed when the page comes up. That is up to 760px, and with `nav` up to 1056px: a tablet held upright has no room for the pages, the content and the panel
- To open it from the app, for a row that was pressed, keep `asideOpen` yourself and change it in `onAsideOpenChange`. In a narrow window the same value opens the drawer. `asideWidth` and `onAsideWidthChange` do the same for the width, to keep it for the next visit
- The button of the menu is in a wide window too. It hides the pages and shows them again. `navCollapsible={false}` takes the button away. With `navCollapsible="rail"` it folds them to a row of icons instead: give every item of the `NavList` an `icon`, and its title becomes the name and the tooltip of the icon
- The edge of the pages can be dragged in the same way, unless `navResizable` is `false`, from 180px to 480px. Dragged to the edge of the window it closes them, and from there it brings them back
- `remember="coffee-shop"` keeps in the browser how wide both sides are and whether they are open, for the next visit. The name is yours: apps at the same address, such as those of one GitHub Pages site, need different names. To keep it yourself, give `navWidth` and `onNavWidthChange`, `navOpen` and `onNavOpenChange`. Your value comes first then
- On a computer the pages stay at the side of a narrow window too. Phones and tablets have the button. `navNarrow="drawer"` puts them behind the button on
  a computer as well
- Without a script the button could do nothing, so it comes when the script runs. With `navCollapsible` written out, it is in the HTML of the server too, and nothing in the bar moves. The browser puts back what it remembers when the script runs: where the first picture has to be right, keep the values in a cookie and give them as `navWidth` and `navOpen`
- Closing and opening in a wide window needs JavaScript in the browser. Where hono draws on the server alone, decide `asideOpen` there, for example from the address

<!-- props: AppLayout -->

## Beside and below (Stack) {#beside-and-below}

`Stack` puts things below each other, and with `row` beside each other. No component has a margin of its own, so the space
always comes from here.

```tsx file=src/PageHead.tsx live
import { Button, Heading, Muted, Stack } from '@najimu/ui/react';

export default function PageHead() {
  return (
    <Stack row align="between">
      <Stack gap="s">
        <Heading level={1}>Orders</Heading>
        <Muted>24 since Monday</Muted>
      </Stack>
      <Button emphasis="strong">New order</Button>
    </Stack>
  );
}
```

A row goes on to the next line when there is no room, so it also works on a phone.

<!-- props: Stack -->

## Columns (Grid) {#columns}

`Grid` makes as many columns as fit. `Card` is a box around things that belong together.

```tsx file=src/Products.tsx live
import { Card, Grid, Heading, Stack } from '@najimu/ui/react';

const PRODUCTS = [
  { name: 'House blend', price: '$12' },
  { name: 'Dark roast', price: '$14' },
  { name: 'Decaf', price: '$13' },
];

export default function Products() {
  return (
    <Grid column="s">
      {PRODUCTS.map(({ name, price }) => (
        <Card key={name}>
          <Stack gap="s">
            <Heading level={3}>{name}</Heading>
            {price}
          </Stack>
        </Card>
      ))}
    </Grid>
  );
}
```

<!-- props: Grid Card -->

## Two parts with a line to drag (Splitter) {#two-parts-with-a-line-to-drag}

`Splitter` puts a line between two parts that people drag to give one of them more room: a list and what is chosen in it, an editor and its preview. `value` is the share of the first part in percent, and the app keeps it.

```tsx file=src/Mailbox.tsx live
import { Splitter } from '@najimu/ui/react';
import { useState } from 'react';

export default function Mailbox() {
  const [share, setShare] = useState(35);
  return (
    <Splitter
      label="Messages"
      value={share}
      onChange={setShare}
      min={20}
      max={60}
      style={{ height: '200px' }}
      first={<p>The list of messages</p>}
      second={<p>The message that is chosen</p>}
    />
  );
}
```

The handle takes the focus: the arrow keys move it, Home and End go to `min` and `max`. `label` names it after the part it resizes. With `vertical`, one part is above the other, and the splitter needs a height. On a narrow screen there is no room for two parts: show one at a time there.

<!-- props: Splitter -->

## The parts of a card

`title`, `actions` and `footer` put the usual parts of a `Card` in their places. With `level`, the title is a heading.

```tsx file=src/Members.tsx live
import { Badge, Button, Card } from '@najimu/ui/react';

export default function Members() {
  return (
    <Card
      title="Members"
      level={2}
      actions={
        <>
          <Badge>3</Badge>
          <Button size="s">Invite…</Button>
        </>
      }
      footer="Changed 2 days ago"
    >
      Everyone here can edit this project.
    </Card>
  );
}
```

<!-- props: Card -->

## Pictures to press (PictureCard) {#pictures-to-press}

`PictureCard` has a picture at the top and its name below, and is pressed as a whole: a template, a slide, a theme.

```tsx file=src/Templates.tsx live
import { Grid, PictureCard } from '@najimu/ui/react';
import { useState } from 'react';

const TEMPLATES = [
  { id: 'letter', title: 'Letter', color: '#bcd7f5' },
  { id: 'poster', title: 'Poster', color: '#f5d9bc' },
  { id: 'menu', title: 'Menu', color: '#c9e7d3' },
];

export default function Templates() {
  const [chosen, setChosen] = useState('letter');
  return (
    <Grid column="s">
      {TEMPLATES.map(({ id, title, color }) => (
        <PictureCard
          key={id}
          title={title}
          pressed={id === chosen}
          onClick={() => setChosen(id)}
          picture={
            <svg viewBox="0 0 160 90">
              <rect width="160" height="90" fill={color} />
              <path d="M56 28h48M56 45h48M56 62h30" stroke="#334" strokeWidth="5" />
            </svg>
          }
        />
      ))}
    </Grid>
  );
}
```

- `current` marks the one that is shown now, and `pressed` one that is chosen. Both have a thicker line around them
- Screen readers hear only the words, so what tells the pictures apart has to be in the title
- `ratio` is the shape of the picture. An `<img>` fills it and is cut at the edges
- It takes the attributes of a `<button>`, such as `onPointerDown` and `onKeyDown`, to drag it or to move it with the keys
- To choose one in a form, use a [`ChoiceCard`](./choosing.md#choices-as-cards)

In a narrow place, up to about 160px, give it `size="s"`: more of the name has room.

<!-- props: PictureCard -->

## A box that keeps its shape (AspectRatio) {#a-box-that-keeps-its-shape}

`AspectRatio` keeps the shape of a picture, a video or a map at any width, so that the page does not jump when it arrives. What is
in it fills the box and is cut at the edges.

```tsx file=src/Cover.tsx live
import { AspectRatio } from '@najimu/ui/react';

export default function Cover() {
  return (
    <div style={{ maxWidth: 320 }}>
      <AspectRatio ratio={16 / 9}>
        <svg viewBox="0 0 40 40" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Hills">
          <rect width="40" height="40" fill="#bcd7f5" />
          <path d="M0 30 Q10 16 20 28 T40 24 V40 H0Z" fill="#3f8f6b" />
        </svg>
      </AspectRatio>
    </div>
  );
}
```

<!-- props: AspectRatio -->

## Headings and lines (Heading, Separator) {#headings-and-lines}

The size of a `Heading` follows from its `level`. Choose the level by where it is in the page, not by how large it should be. One
`level={1}` on each page, and none skipped. `level={4}` is smaller than the text around it: for the parts of a narrow panel.

`Separator` is a line between two parts. Often space, or a heading, does it better. With a word in it
(`<Separator>or</Separator>`), it stands between two ways to do the same thing.

<!-- props: Separator -->

<!-- props: Heading -->

## Supporting text (Muted, VisuallyHidden) {#supporting-text}

`Muted` is for text that supports the text next to it, and `size="s"` makes it small. `VisuallyHidden` is read by screen readers and not shown. Use it where the eye sees something from the place
or from a picture.

<!-- props: Muted VisuallyHidden -->

## Icons

Icons are a package of their own, `@najimu/icons`: [Icons](../icons.md) has the list, and how to use them in these components.
