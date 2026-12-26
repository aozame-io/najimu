# @najimu/devtools

Parts for tools that developers use, in the look of [Najimu](https://github.com/aozame-io/najimu/tree/main/packages/ui),
for React, Preact and hono/jsx: code that runs in
a sandbox, a page in a frame and the link to it, tools to measure and draw on a page, pictures of it, and
frames that look like a device.

This is an early version: names and props can still change.

```sh
bun add @najimu/devtools   # or npm i, pnpm add, yarn add
```

| Framework        | Import from               |
| ---------------- | ------------------------- |
| React 19         | `@najimu/devtools/react`  |
| Preact 11        | `@najimu/devtools/preact` |
| hono/jsx, hono 5 | `@najimu/devtools/hono`   |

- `@najimu/ui`, `@najimu/core` and `@najimu/theme` come with it. Put the `UiProvider` of one of them around the app
  once: it hands the language and the theme to all packages.
- The parts speak English. Give the provider the words of each package for another language:
  `words={{ ja: [ja, devtoolsJa] }}`, with `ja` from `@najimu/ui` and `devtoolsJa` from here. Chinese is `devtoolsZhHans`.
- The styles come with the parts where a bundler builds the app, and with the provider where hono/jsx draws on a
  server. A page that no bundler makes links `@najimu/ui/styles.css` and then `@najimu/devtools/styles.css`.
- `DeviceArt`, `TurnPad` and `deviceShape` are the parts of `DeviceFrame`, for a screen that your app places itself.
- `@najimu/devtools/draw`, `/page` and `/picture` are the tools without a framework, and `/frame` is the end of the
  link that a page inside a `Frame` loads.

## License

MIT

What it contains from others is in `THIRD_PARTY_NOTICES.md`.
