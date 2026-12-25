# @najimu/code

Code to read in the look of [Najimu UI](https://github.com/aozame-io/najimu/tree/main/packages/ui), for
React, Preact and hono/jsx: the colors of its language, line numbers, and buttons that copy it and
break long lines.

This is an early version: names and props can still change.

```sh
bun add @najimu/code   # or npm i, pnpm add, yarn add
```

```tsx
import { CodeViewer } from '@najimu/code/react';

export function Source({ text }: { text: string }) {
  return <CodeViewer name="src/Button.tsx" text={text} />;
}
```

| Framework        | Import from           |
| ---------------- | --------------------- |
| React 19         | `@najimu/code/react`  |
| Preact 11        | `@najimu/code/preact` |
| hono/jsx, hono 5 | `@najimu/code/hono`   |

- **You load the languages you show.** [highlight.js](https://highlightjs.org) (BSD-3-Clause) reads
  them. It is in this package in parts, and each language is fetched when a text in it first appears.
  Until then the text shows in one color.
- **Long files stay light.** Only the lines that came near the window are drawn one by one. The search
  of the browser still finds all of them.
- **Safe for a text from anybody.** The code never becomes HTML.
- **In the colors of Najimu UI**, in the light and the dark theme.

The styles come with the viewer when a bundler builds the app. A page that hono/jsx draws on a
server without a bundler for CSS puts `<CodeStyles />` on the page once; a page without a build at all
links `@najimu/code/styles.css` after `@najimu/ui/styles.css`.

The guide is at <https://aozame-io.github.io/najimu/ui/code>.

## Licence

MIT. `highlight/` holds parts of highlight.js; its licence is in `THIRD_PARTY_NOTICES.md`.
