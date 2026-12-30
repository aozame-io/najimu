# Install Najimu

```sh
bun add @najimu/ui
```

npm, pnpm and Yarn work too: `npm install @najimu/ui`.

There is one entry per framework. Import only from yours:

- `@najimu/ui/react`: React 19 or later
- `@najimu/ui/preact`: Preact 11 or later
- `@najimu/ui/hono`: Hono 5 or later

An older version stops with an error. npm does not install the two together. Bun does, and then the build stops with Hono,
and the app stops when it starts with React and Preact.

## Packages

`@najimu/ui` has what every app uses. The rest is in packages by use, so that you add only what you need. Install each of them beside
`@najimu/ui`. All packages have the same version: update them together.

| Package                | What is in it                                                                                        |
| ---------------------- | ---------------------------------------------------------------------------------------------------- |
| `@najimu/ui`           | Buttons, fields, dialogs, menus, tables, dates, colors, layout                                       |
| `@najimu/icons`        | Icons                                                                                                |
| `@najimu/chat`         | Messages, replies of an assistant, reactions, emoji, calls                                           |
| `@najimu/media`        | Pictures, video, music, recorder, camera, cropping                                                   |
| `@najimu/heic`         | Photos of an iPhone (HEIC), in the browsers that do not open them                                    |
| `@najimu/files`        | Lists of files, uploads, previews, CSV and JSON, fonts, comments                                     |
| `@najimu/dashboard`    | Dashboards, boards, schedules, a table to edit                                                       |
| `@najimu/organization` | Members, invitations, roles, teams, a switch of organizations                                        |
| `@najimu/cards`        | Cards of members, payment cards, tickets                                                             |
| `@najimu/barcode`      | QR codes and barcodes, to show and to read                                                           |
| `@najimu/devtools`     | Running code, frames, devices, tools for a page                                                      |
| `@najimu/docs`         | [Sites of documentation, from Markdown](https://github.com/aozame-io/najimu/tree/main/packages/docs) |
| `@najimu/charts`       | Charts                                                                                               |
| `@najimu/maps`         | Maps of the world and of countries                                                                   |
| `@najimu/street-map`   | A map down to the streets                                                                            |
| `@najimu/markdown`     | Markdown, and editors for it                                                                         |
| `@najimu/code`         | Code and changes                                                                                     |
| `@najimu/pdf`          | PDF files                                                                                            |
| `@najimu/office`       | Excel and Word files                                                                                 |
| `@najimu/model`        | 3D models                                                                                            |

`@najimu/theme` (colors, sizes and fonts as CSS) and `@najimu/core` (the provider) come along by themselves.

## Set up your app

Put `UiProvider` around your app once, inside `<body>`:

```tsx file=src/main.tsx
import { UiProvider } from '@najimu/ui/react';
import { createRoot } from 'react-dom/client';

import './app.css';
import Hello from './Hello';

createRoot(document.querySelector('#root')!).render(
  <UiProvider locale="en-US">
    <Hello />
  </UiProvider>,
);
```

It takes the [language and the country](./languages.md) of your app, and its [theme](./theming.md#light-and-dark). Without them, the
components speak English and are light.

An app in Japanese or Chinese gives the words too. `locale` alone changes the dates and the digits, and the components still say `Required` in
English:

```tsx nocheck
import { ja, UiProvider } from '@najimu/ui/react';

<UiProvider locale="ja-JP" words={{ ja }}>
```

Forget them, and the console says so while you develop.

The styles come with the components: your bundler adds those of the components you use, and no others. For that, import the components by
name. With `import * as ui` or `export *`, Bun adds the styles of all components, and esbuild adds them all in any case. When Hono draws the page on a
server, `UiProvider` writes them into the page.

<!-- props: UiProvider Tokens -->

For the page itself there is [`AppLayout`](./components/layout.md#the-page-around-an-app), with a bar on top and the pages at the side. It sets the
text and the background too. Without it, do that in your own CSS:

```css file=src/app.css
body {
  margin: 0;
  font: var(--najimu-text-m) / 1.45 var(--najimu-font);
  color: var(--najimu-text);
  background: var(--najimu-bg);
}
```

The styles of the components are in the cascade layer `najimu`. CSS outside of a layer wins over it, whatever its selector, so
you never need `!important` to change something.

So a rule for all elements, such as `button { font: inherit; color: inherit }` in a reset, wins too, and takes the weight and the color
from tabs and tools. Put such rules in a layer inside `najimu`. There the components win over them, wherever your CSS is loaded, and the
rest of your CSS still wins over the components:

```css
@layer najimu.reset {
  button,
  input,
  select,
  textarea {
    font: inherit;
    color: inherit;
  }
}
```

A reset from a package goes there with `@import url('…') layer(najimu.reset);`.

## A first component

```tsx file=src/Hello.tsx live
import { Button, Notice, Stack } from '@najimu/ui/react';
import { useState } from 'react';

export default function Hello() {
  const [saved, setSaved] = useState(false);
  return (
    <Stack>
      <Stack row>
        <Button emphasis="strong" onClick={() => setSaved(true)}>
          Save
        </Button>
      </Stack>
      {saved ? <Notice tone="success">Everything is saved.</Notice> : null}
    </Stack>
  );
}
```

## Your framework

Each page takes you from an empty folder to a first screen, and says where the framework needs something of its own:

- [React](./frameworks/react.md), with Vite
- [Next.js](./frameworks/nextjs.md), with server components
- [Astro](./frameworks/astro.md), with islands
- [Preact](./frameworks/preact.md), with Vite
- [Hono](./frameworks/hono.md), with hono/jsx on a server, such as Cloudflare Workers

For a page with none of them, there are [small parts without a framework](./without-a-framework.md).

## With Tailwind CSS

Tailwind brings a reset, which takes the box and the padding from the buttons if it comes after the components. Its classes, such as `rounded-full`, have the
opposite problem: they do nothing on a component if they come before it. One line at the top of your CSS puts all of them in order:

```css
@layer theme, base, najimu, components, utilities;
@import 'tailwindcss';
```

Import that CSS file **before** anything from Najimu, in the first line of `src/main.tsx` or of the root layout. The first file that names the layers decides
their order, so the line has no effect after the components.

## Pages without a bundler

React or Preact drawn only on a server, with no bundler for the browser, has nothing that brings the styles. Link
`@najimu/ui/styles.css` there, which has all of them in one file. Do not link it anywhere else, or the page loads the styles twice.

## Browsers

Buttons that open a dialog use the browser's `command` and `commandfor` attributes. All major browsers
have them since:

- Chrome and Edge 135 (April 2025)
- Firefox 144 (October 2025)
- Safari 26.2 (December 2025)

Najimu is made for the latest Chrome, Edge, Firefox and Safari. For older ones, load a polyfill of invoker commands before your app, or
keep `open` of the `Dialog` in your own state.

The automatic tests run in Chrome, and those that go through the components also in Firefox and in WebKit, the engine of Safari.

## Check that it works

Render a `Button`. If it looks like a button of your browser, the styles are missing: with Hono, look for
`UiProvider`; otherwise, whether your bundler takes the CSS that a package imports. If the page stays white in the dark theme, the `body` rule is.
