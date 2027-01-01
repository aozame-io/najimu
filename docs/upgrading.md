# Upgrading

What an app has to change when it takes a new version. A version that is not listed needs no change. What a version adds is in
[What's new](./whats-new.md).

## New in 0.3.0

Take all `@najimu` packages of your app to 0.3.0 at once, so that they have the same version.

This version gives values and events the same shape and the same name in every component. TypeScript shows all of the places to change in a TypeScript app; in a
JavaScript app, look for the names of the first column.

| Before                                                  | After                                                                                    | Why                                                                                                     |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `<ComboBox value={person} onChange={setPerson}>`        | `<ComboBox value={person?.id} onChange={(id, person) => setPerson(person)}>`             | All controls that choose something hold ids now, as `Select` and `RichSelect` do. The item comes second |
| `<MultiSelect value={tags} onChange={setTags}>`         | `<MultiSelect value={tags.map(({ id }) => id)} onChange={(ids, tags) => setTags(tags)}>` | All controls that choose something hold ids now, as `Select` and `RichSelect` do. The item comes second |
| `<ComboBox onSearch={find} value={person}>`             | `<ComboBox onSearch={find} value={person?.id} chosenItem={person}>`                      | `items` may not have what is chosen. Without it, the field shows the id until the item was found        |
| `<ListBox value={['list']} onChange={([id]) => f(id)}>` | `<ListBox value="list" onChange={f}>`                                                    | One choice is one id. With `multiple` it is a list, as before                                           |
| `<Tabs selected={x} onSelect={f}>`                      | `<Tabs value={x} onChange={f}>`                                                          | It holds a value and changes it, as `SegmentedControl` does                                             |
| `<TabPanel selected={x}>`                               | `<TabPanel value={x}>`                                                                   | The same                                                                                                |
| `<DocumentTabs selected={x} onSelect={f}>`              | `<DocumentTabs value={x} onChange={f}>`                                                  | The same                                                                                                |
| `onToggle={f}` of `Disclosure`, `Menu`, `Popover`       | `onOpenChange={f}`                                                                       | It is called for both ways, as `onAsideOpenChange` is                                                   |
| `{ id, title, onRun: f }` in `CommandPalette`           | `{ id, title, onClick: f }`                                                              | It is a button, and has the name of one                                                                 |
| `toast(text, { action: { label, onPress: f } })`        | `{ label, onClick: f }`                                                                  | It is a button, and has the name of one                                                                 |
| `{ label, onPress: f }` in `SwipeActions`               | `{ label, onClick: f }`                                                                  | It is a button, and has the name of one                                                                 |
| `<CommentOffer onPress={f}>`                            | `<CommentOffer onClick={f}>`                                                             | It is a button, and has the name of one                                                                 |

What did not change: `TextField`, `Select` and the other fields of the browser still give you the event in `onChange`, so that `register` of React Hook Form works with
them. Lists of things keep `selected` and `onSelect`: `Tree`, `DataTable`, `FileBrowser` and the like.

## New in 0.2.1

Two small things to rewrite, both of which TypeScript shows:

- `onFocus` and `onBlur` of a `TimeSelect` get an event with only `target` and `relatedTarget`. Read `e.target` where you read `e.currentTarget`
- In words of your own, `redo` is now with those of `@najimu/ui`, beside `undo`, and no longer with those of `@najimu/devtools`

One thing behaves in another way, and there is **no error** for it: a `DataTable` with more than 200 rows only has those near what is in sight on
the page. See [Long tables](./components/data.md#long-tables).

- A test that looks for a row further down does not find it. Give the table `wholeUpTo={Infinity}` there, scroll to the row, or filter the table first
- The search of the browser does not find the rows that are not there. Where people use it, give the columns a `filter`, or raise `wholeUpTo`
- Code of yours that counts the `<tr>`, or takes one by its number, gets others. `aria-rowindex` on a row says its place, and the head is 1
- Rows are printed as before, all of them

Two smaller ones, also with **no error**:

- What a `Popover` gets as a function is not on the page before it opens for the first time. In a test, press its button first
- A `Popover`, and a field with a panel such as `DatePicker`, closes when an `<iframe>` of the page is pressed

## New in 0.2.0

Take all `@najimu` packages of your app to 0.2.0 at once, so that they have the same version. If you have an alpha of it, take the `@alpha` off:
that name has the next version, which is still being made. From 0.2.0-alpha.9 there is nothing to rewrite.

This version makes the props safer and gives every control of a form the names that HTML has. TypeScript shows most of the places to
change. Those that it cannot show are marked with **no error**.

### Props to rewrite

| Before                                                                                                   | After                                                                   | Why                                                                                  |
| -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `<SegmentedControl selected={x} onSelect={f}>`                                                           | `<SegmentedControl value={x} onChange={f}>`                             | What a form sends has the names of HTML                                              |
| `<ListBox selected={x} onSelect={f}>`                                                                    | `<ListBox value={x} onChange={f}>`                                      | The same                                                                             |
| `<Switch onChange={(e) => f(e.currentTarget.checked)}>`                                                  | `<Switch onChange={f}>`                                                 | It gets `true` or `false`, as from `Choice`                                          |
| `<TimeSelect onChange={(e) => f(e.currentTarget.value)}>`                                                | `<TimeSelect onChange={f}>`                                             | It gets the time, or `undefined`, as from `TimeField`                                |
| `<TimeSelect ref={r}>`                                                                                   | Give it an `id`                                                         | It is no plain list of the browser any more: it keeps its value and resets by itself |
| `<TextField type="checkbox">`, `radio`, `range`, `color`, `submit`, `button`, `reset`, `image`, `hidden` | `Choice`, `Slider`, `ColorPicker`, `Button`; for `hidden`, an `<input>` | They had the look of a text field, and no use                                        |

### Props that can no longer be written

They have no effect either when they come past the types, as `{...settings}` out of data can.

| Before                                                                                                     | After                                                                                    | Why                                                                          |
| ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `srcDoc`                                              | Write `children`. For text from a user `Markdown`, for a page of HTML `<Frame html={…}>` | A script in the text would run as your app                                   |
| `href="javascript:…"`, also in `action`, `formAction` and `src` of `Frame`                                 | `onClick` of a `Button`                                                                  | The same. A link with such an address has none now                           |
| `onclick="…"`, a handler as a string                                                                       | `onClick={f}`                                                                            | The same                                                                     |
| `<Frame sandbox={['allow-scripts', 'allow-same-origin']}>` for `html` or a page of your own (**no error**) | `sandbox={false}` for a page that you trust, or leave `allow-same-origin` out            | With both, the page can take the sandbox off. `allow-same-origin` is dropped |

### The colors are ink {#the-colors-are-ink}

There is **no error** for this. Where your app sets no `accent`, the main color is ink instead of indigo: near black in the light theme, near white in
the dark one. Primary buttons, links, what is selected, switches, the focus line, and charts and maps with one color change with it. The grays change a
little, and the colors of success, warning and failure are calmer. The eight colors of charts with several series stay as they were.

An app that sets an `accent` keeps it, and only its grays and its status colors change. Look once at where your app shows something by the main color alone,
such as a mark in your own CSS with `--najimu-accent`: ink beside text does not stand out.

To keep what it was, give `UiProvider` the colors of before. The accent alone is enough if you like the new grays:

```tsx file=src/ColorsOfBefore.tsx
import { Button, UiProvider, type Tokens } from '@najimu/ui/react';

const before: Tokens = {
  accent: { light: '#5b5bd6', dark: '#8f8ff0' },
  bg: { light: '#f6f7f9', dark: '#15171b' },
  surface: { light: '#ffffff', dark: '#1c1f24' },
  surfaceHover: { light: '#f0f2f5', dark: '#2c2f35' },
  border: { light: '#e3e6ea', dark: '#3a3f48' },
  inputBorder: '#7f8691',
  text: { light: '#1d2330', dark: '#e6e8eb' },
  textMuted: { light: '#4c525b', dark: '#bbc0c8' },
  danger: { light: '#991e3b', dark: '#ff93a9' },
  success: { light: '#075d36', dark: '#7fd4a0' },
  warning: { light: '#724a00', dark: '#f2b26b' },
};

export default function ColorsOfBefore() {
  return (
    <UiProvider tokens={before}>
      <Button emphasis="strong">Save</Button>
    </UiProvider>
  );
}
```

### Buttons say how strong they are {#buttons-say-how-strong-they-are}

`tone` and `quiet` were two props for one thing. Now `emphasis` says how much a button stands out, and `tone` only what it means. TypeScript
shows the places to change, but for the third row (**no error**).

| Before                           | After                                                                                   | Why                                                                 |
| -------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `<Button tone="primary">`        | `<Button emphasis="strong">`                                                            | Solid ink, for the one thing to do                                  |
| `<Button quiet>`                 | `<Button emphasis="quiet">`                                                             | No box until the pointer is on it                                   |
| `<Button tone="danger">`         | The same, or with `emphasis="strong"` for the button that takes something away for good | `danger` alone is a line and a word in red now, and was a solid red |
| `ButtonTone`                     | `ButtonEmphasis`                                                                        | The type of the prop                                                |
| `<Notice tone="info">`           | `<Notice tone="neutral">`                                                               | The same name as in `Badge`                                         |
| `<ConfirmDialog tone="primary">` | `<ConfirmDialog tone="neutral">`                                                        | The same                                                            |
| `<KeyButton tone="accent">`      | `<KeyButton emphasis="strong">`                                                         | The key that ends the entry                                         |
| `<KeyButton tone="strong">`      | `<KeyButton emphasis="quiet">`                                                          | A key that does something, such as deleting                         |

Every other button has the same change: `ButtonLink`, `IconButton`, `CopyButton`, `LocationButton` and `button` of `@najimu/ui/dom`, and `quiet` of `ToggleButton`.
A toast takes `neutral` instead of `info` as `Notice` does, and an action of `SwipeActions` takes `neutral` instead of `primary`.

[scripts/rewriteLooks.ts](https://github.com/aozame-io/najimu/blob/main/scripts/rewriteLooks.ts) rewrites most of these. Save the one file in your app and run it with Bun. It does not change keys:

```bash
bun rewriteLooks.ts src          # says what it would do
bun rewriteLooks.ts src --write  # writes it
```

Then it lists the lines that a person has to decide, such as each `tone="danger"`.

### Larger text, and pages up to the top

There is **no error** for this either.

- **Text and controls are larger**: text is 16px instead of 14px, small text 14px instead of 12px, and buttons and fields are 36px high instead of 28px.
  Rows that were just high enough may need more room. The sizes of before come back with `tokens`, as below
- **The ground is a light gray**, and cards lie on it without a line around them. What is chosen lies on thinned ink, and
  solid ink is left to the button to press
- **The pages of an `AppLayout` reach the top of the window**, and the bar is over the content alone. `title` stands over the pages. A `Sidebar`
  with a `title` has its own there, and the one of the `AppLayout` stays in the bar. There is no prop for the order of before: what is in
  `nav` and `title` works as it is
- **The `title` of an `AppLayout` with pages is in the HTML twice**, over the pages and in the bar, and CSS hides the one that is not needed. A test that takes
  the first one, such as `getByText('Shop').first()`, may get the hidden one. In Playwright, take the one that is seen: `getByText('Shop').filter({ visible: true })`
- **The edge of the pages can be dragged** without `navResizable`. With `navResizable={false}` it stays where it is
- **On a computer the pages stay at the side in a narrow window too**, down to 480px. `navNarrow="drawer"` puts them behind a button, as before
- **`accent` of a `Badge` and a `Tag`** is a line of ink around the word, not a fill
- **The arrow of a `NavList` with `collapsible`** is before the name instead of after it

```tsx file=src/SizesOfBefore.tsx
import { Button, UiProvider } from '@najimu/ui/react';

export default function SizesOfBefore() {
  return (
    <UiProvider tokens={{ fontSize: 14, controlHeight: 28 }}>
      <Button emphasis="strong">Save</Button>
    </UiProvider>
  );
}
```

### Types that got wider

This concerns only code that reads the types, such as a component of your own that takes `ColorPickerProps`. TypeScript shows it.

- `value` and `onChange` can be left out of the controls that are listed in [What's new](./whats-new.md#forms-and-fields), so in their types both can be `undefined`. The
  same goes for `value` and `max` of `Progress`, and for `max` of `ProgressCircle` and `Meter`
- `ratio` of `Image`, `Gallery`, `Video`, `Frame`, `AspectRatio` and the small window is a number or a text such as `'16 / 9'`

### What behaves in another way

There is **no error** for these.

- The pages at the side of an `AppLayout` can be put away without asking for it: the button of the menu is in a wide window too. An `AppLayout` with only `nav`
  gets a bar for it. `navCollapsible={false}` brings back what it was. Pages without a script look the same as before
- The pages at the side of an `AppLayout` stay in the window while the content scrolls, and scroll by themselves
- An `AppLayout` with both `nav` and `aside` has `aside` in its `Drawer` up to 1056px, not 760px, and closed when the page comes up. With only one of them nothing changes
- With `navResizable` the edge also closes the pages: Home goes to 0 and not to 180px. Folded to icons (`rail`) they have the edge too. With `navCollapsible={false}` it is as before
- `ConfirmDialog` closes at the press when nothing is under way, also when `busy={false}` is written. Set `busy` to `true` in `onConfirm`, before
  you wait for anything. Before, writing `busy` at all kept it open
- `RichSelect` and `TreeSelect` with `required` and nothing chosen stop the form, as all others do
- A `SegmentedControl` without `name` is not sent. Before, it was sent under a name nobody had given
- The reset of a form brings back what a control began with, where the app does not hold the value
- `MiniWindow` follows its place with the CSS of the browser only, which Chrome 125, Firefox 147 and Safari 26 have
- A press on the arrow of a row in `TreeSelect` only opens and closes that row. Before, it chose the row too
- A page with `UiProvider` stops at its top and bottom instead of bouncing, and a phone no longer loads it again when it is pulled down. [One line of CSS](./theming.md#the-top-and-the-bottom-of-the-page) brings both back
- An app with React 18, Preact 10, Hono 4 or older stops with an error: with Hono when it is built, with the others when it starts. Najimu never supported them, but Bun
  installed them together without a word, and some components worked. [Install](./install.md) has the versions

## New in 0.1.4

Nothing to rewrite. One thing looks different: a chart or a map with one color takes the `accent` of your theme. `color: 1` on the series brings the old one back.
