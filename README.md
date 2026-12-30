# Najimu

<img src="apps/site/logo.svg" width="64" height="64" alt="">

Najimu - UI components for React, Preact, and Hono

**[Documentation](https://aozame-io.github.io/najimu/)** · [Components](https://aozame-io.github.io/najimu/components/) · [Sample apps](https://aozame-io.github.io/najimu/apps/) · [Catalog](https://aozame-io.github.io/najimu/catalog/) · [日本語](README.ja.md)

![Two sample apps, a café in warm colors and a dark monitor of a factory, made from the same components](.github/images/samples.webp)

- **One source, three frameworks**: the props and the look are the same in React, Preact and hono/jsx
- **Accessible from the start**: made for the keyboard and screen readers, and tested in Chrome, Firefox and Safari
- **Light**: an app carries only the components that it uses, with their CSS
- **Yours**: a few tokens change the colors, the corners and the type of all of them

This is an early version: names and props can still change. [Upgrading](https://aozame-io.github.io/najimu/upgrading) says what to do.

## Start

```sh
bun add @najimu/ui   # or npm i, pnpm add, yarn add
```

```tsx
import { Button, FormField, TextField } from '@najimu/ui/react';

export function Invite() {
  return (
    <form>
      <FormField label="Name">{(control) => <TextField {...control} name="name" />}</FormField>
      <Button type="submit" emphasis="strong">
        Invite
      </Button>
    </form>
  );
}
```

Import from `@najimu/ui/preact` or `@najimu/ui/hono` for the others. [Install](https://aozame-io.github.io/najimu/install) has the rest: the provider, resets, and
the versions of the frameworks and the browsers.

- [React](https://aozame-io.github.io/najimu/frameworks/react), [Next.js](https://aozame-io.github.io/najimu/frameworks/nextjs), [Astro](https://aozame-io.github.io/najimu/frameworks/astro), [Preact](https://aozame-io.github.io/najimu/frameworks/preact),
  [Hono](https://aozame-io.github.io/najimu/frameworks/hono), and [without a framework](https://aozame-io.github.io/najimu/without-a-framework)
- [Work with an AI assistant](https://aozame-io.github.io/najimu/ai): `llms.txt`, and a text for your `AGENTS.md`

## Packages

| Package                                         | What it has                                                                     |
| ----------------------------------------------- | ------------------------------------------------------------------------------- |
| [`@najimu/ui`](packages/ui)                     | What every screen needs: buttons, fields, menus, tables, layouts                |
| [`@najimu/icons`](packages/icons)               | Icons                                                                           |
| [`@najimu/charts`](packages/charts)             | Charts                                                                          |
| [`@najimu/maps`](packages/maps)                 | The world and its countries as maps                                             |
| [`@najimu/street-map`](packages/street-map)     | A map to zoom in to the streets                                                 |
| [`@najimu/markdown`](packages/markdown)         | Shows and edits Markdown                                                        |
| [`@najimu/code`](packages/code)                 | Viewers for code and for changes                                                |
| [`@najimu/pdf`](packages/pdf)                   | A viewer for PDF                                                                |
| [`@najimu/office`](packages/office)             | Viewers for Excel and Word                                                      |
| [`@najimu/model`](packages/model)               | Viewers for 3D models and VRM                                                   |
| [`@najimu/chat`](packages/chat)                 | Chats, talks with an AI, emoji, voice input and video calls                     |
| [`@najimu/media`](packages/media)               | Video, music, camera, recording and cropping of pictures                        |
| [`@najimu/heic`](packages/heic)                 | Shows the photos of an iPhone (HEIC) in browsers that cannot                    |
| [`@najimu/files`](packages/files)               | Lists, uploads, previews and comments of files                                  |
| [`@najimu/dashboard`](packages/dashboard)       | Dashboards, calendars and large tables                                          |
| [`@najimu/organization`](packages/organization) | Members, invitations, roles, teams, and switching between organizations         |
| [`@najimu/cards`](packages/cards)               | Member cards, payment cards and tickets                                         |
| [`@najimu/barcode`](packages/barcode)           | Shows and reads QR codes and barcodes                                           |
| [`@najimu/devtools`](packages/devtools)         | Parts for developer tools: frames, colors, screenshots                          |
| [`@najimu/docs`](packages/docs)                 | A website for your documentation, from a folder of Markdown and one config file |
| [`@najimu/core`](packages/core)                 | `UiProvider`: the language, the theme and the look. It comes with the others    |
| [`@najimu/theme`](packages/theme)               | Colors, spaces and type as CSS. It comes with the others                        |

All of them have the same version, and an app has one `core`. What changed is in [What's new](https://aozame-io.github.io/najimu/whats-new).

## Take part

Questions, bugs and ideas are welcome as [issues](https://github.com/aozame-io/najimu/issues), in English or Japanese. To change the code, see
[CONTRIBUTING.md](CONTRIBUTING.md).

[MIT](LICENSE)
