# Without a framework

`@najimu/ui/dom` has the small parts of Najimu as functions that return an element, for a plugin, a small script or a page that uses no
framework. They have the HTML and the CSS of the components, so both look the same on one page.

```ts file=src/bar.ts
import { search } from '@najimu/icons/drawings';
import { search as searchSolid } from '@najimu/icons/drawings/solid';
import { badge, button, drawing, h, toolButton } from '@najimu/ui/dom';

const open = () => console.log('open');

document.body.append(
  toolButton({ icon: drawing(search, searchSolid), label: 'Search', onClick: open }),
  button({ emphasis: 'strong', onClick: open }, 'Open'),
  h('p', null, badge({ tone: 'success' }, 'Paid'), ' Order 12'),
);
```

A function has the name of the component with a small first letter, takes the same props, and then what is in it. `class` and any other
attribute go to the element, and `on…` listens to an event. `h` makes any other element in the same way.

An app in React, Preact or hono/jsx uses the [components](./components/index.md) instead. There are more of them, and they draw themselves
again when something changes.

## What there is

| For             | Functions                                                                                                         |
| --------------- | ----------------------------------------------------------------------------------------------------------------- |
| Text and states | `badge`, `dot`, `muted`, `empty`, `errorBox`, `errorArtSvg`                                                       |
| Buttons         | `button`                                                                                                          |
| Fields          | `textField`, `textArea`, `selectField`, `switchField`, `choice`, `choices`, `setInvalid`                          |
| Toolbars        | `tool`, `toolButton`, `toolSelect`, `toolMenu`, `toolSeparator`, `setToolActive`, `toggleSelectList`, `keepFocus` |
| Menus           | `menuAnchor`, `menuBody`, `menuCheckbox`, `menuField`, `menuDetails`, `menuItemForKey`                            |
| Panels, tabs    | `panelHeader`, `logList`, `logName`, `logText`, `tabList`                                                         |
| Icons           | `icon`, `drawing`                                                                                                 |
| Helpers         | `h`, `cx`, `toggleClass`, `hasClass`, `valueOf`, `checkedOf`, `deviceOf`                                          |

`Select` and `Switch` are `selectField` and `switchField`, because `switch` is a word of JavaScript.

## When something changes

A function draws once. Change the element yourself, or make a new one and replace the old. `setInvalid` and `setToolActive` change the look
of one that is on the page already:

```ts file=src/field.ts
import { errorBox, setInvalid, textField, valueOf } from '@najimu/ui/dom';

const message = errorBox({ alert: true, hidden: true });
const field = textField({
  'aria-label': 'Amount',
  inputmode: 'decimal',
  onInput: (event) => {
    const wrong = Number.isNaN(Number(valueOf(event)));
    setInvalid(field, wrong);
    message.hidden = !wrong;
    message.textContent = wrong ? 'Write a number, such as 12.5' : '';
  },
});
document.body.append(field, message);
```

## Styles

A bundler brings the styles of the functions you use, and only those. On a page without a bundler, link
`@najimu/ui/styles.css`, as in [Install](./install.md#pages-without-a-bundler). The colors follow the [theme](./theming.md) of the page.

## Icons

`drawing` turns the data of [`@najimu/icons/drawings`](./icons.md#as-data) into an icon. The parts with an `icon` take that, or the `<svg>`
element of any other set. `icon(drawing(search))` gives the element by itself. A drawing is written into the page as HTML: use only those
from your own code, not what somebody typed.

## On a server

The functions that make elements need a page. `errorArtSvg` gives text, so a server can write it into an error page:

```ts file=src/notFound.ts
import { errorArtSvg } from '@najimu/ui/dom';

export const notFound = (): string => `<!doctype html>
<html lang="en">
  <title>Not found</title>
  <link rel="stylesheet" href="/najimu.css" />
  <main>${errorArtSvg('notFound')}<h1>This page is not here</h1></main>
</html>`;
```
