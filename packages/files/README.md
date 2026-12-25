# @najimu/files

Files in the look of [Najimu UI](https://github.com/aozame-io/najimu/tree/main/packages/ui),
for React, Preact and hono/jsx: a browser for them, a place to drop them, uploads and
downloads, previews of tables, JSON, text and fonts, and comments on them.

This is an early version: names and props can still change. It is not on npm yet.

```sh
bun add @najimu/files   # or npm i, pnpm add, yarn add
```

```tsx
import { DropZone } from '@najimu/files/react';

export const Send = () => (
  <DropZone title="Drop files here" onFiles={(files) => console.log(files)} />
);
```

| Framework        | Import from            |
| ---------------- | ---------------------- |
| React 19         | `@najimu/files/react`  |
| Preact 11        | `@najimu/files/preact` |
| hono/jsx, hono 5 | `@najimu/files/hono`   |

- `@najimu/ui`, `@najimu/core` and `@najimu/theme` come with it. Put the `UiProvider` of one of them around the app
  once: it hands the language and the theme to all packages.
- The parts speak English. Give the provider the words of each package for another language:
  `words={{ ja: [ja, filesJa] }}`, with `ja` from `@najimu/ui` and `filesJa` from here. Chinese is `filesZhHans`.
- The styles come with the parts where a bundler builds the app, and with the provider where hono/jsx draws on a
  server. A page that no bundler makes links `@najimu/ui/styles.css` and then `@najimu/files/styles.css`.

## License

MIT
