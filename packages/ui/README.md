# @najimu/ui

The components that most screens need, such as buttons, fields, menus, tables and layouts, for React, Preact and
hono/jsx, with the same props and CSS in all three. It needs nothing but the other packages of
[Najimu](https://github.com/aozame-io/najimu), which come with it.

This is an early version: names and props can still change.

```sh
bun add @najimu/ui   # or npm i, pnpm add, yarn add
```

Import the components from the entry of your framework. Their styles come with them:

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

| Framework        | Import from         |
| ---------------- | ------------------- |
| React 19         | `@najimu/ui/react`  |
| Preact 11        | `@najimu/ui/preact` |
| hono/jsx, hono 5 | `@najimu/ui/hono`   |

- Without a framework, `@najimu/ui/dom` has the small parts as
  [functions that return an element](https://aozame-io.github.io/najimu/without-a-framework).
- Put `UiProvider` around the app once, inside `<body>`. When hono renders on a server without a
  bundler for CSS, it writes the styles into the page. Everywhere else the bundler brings them, and
  `UiProvider` adds none.
- Give it the language, the country and the theme of your app:
  `<UiProvider locale="ja-JP" theme="system" words={{ ja }}>`. The components speak English; `ja` and
  `zhHans` are ready to import, and any other language is an object of the same shape. Inside,
  `useUi()` returns `{ locale, theme, setLocale, setTheme }` for a switch in your header.
- A bundler keeps only the components you use, and only their styles, when you import them by name. esbuild keeps the
  styles of all components.
- With a strict Content-Security-Policy, give the nonce of `style-src` to hono's provider:
  `<UiProvider nonce={nonce}>`.
- `@najimu/ui/styles.css` has all the styles in one file, for a page that no bundler makes, such as
  React or Preact drawn only on a server. It includes those of `@najimu/core` and `@najimu/theme`. Link it only there (in hono with
  `<UiProvider styles={false}>`), or the page gets the styles twice.
- All CSS is in `@layer najimu`, so your own CSS wins. That includes a reset such as `button { font: inherit }`:
  [put it in `@layer najimu.reset`](https://aozame-io.github.io/najimu/install#set-up-your-app).

For the text and background of the page, use the same values:

```css
body {
  margin: 0;
  font: var(--najimu-text-m) / 1.45 var(--najimu-font);
  color: var(--najimu-text);
  background: var(--najimu-bg);
}
```

## Every component

The [list of the components](https://aozame-io.github.io/najimu/llms.txt) is plain text, for you and for an AI assistant. The guide of the
installed version is also in this package: `docs/llms.txt`, and the pages beside it as Markdown. How to
tell the assistant about it is in [Work with an AI assistant](https://aozame-io.github.io/najimu/ai).

## License

MIT
