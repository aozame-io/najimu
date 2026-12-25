# @najimu/cards

Cards in the look of [Najimu UI](https://github.com/aozame-io/najimu/tree/main/packages/ui),
for React, Preact and hono/jsx: a membership card, a payment card and a ticket, which turn and
catch the light.

This is an early version: names and props can still change. It is not on npm yet.

```sh
bun add @najimu/cards   # or npm i, pnpm add, yarn add
```

| Framework        | Import from            |
| ---------------- | ---------------------- |
| React 19         | `@najimu/cards/react`  |
| Preact 11        | `@najimu/cards/preact` |
| hono/jsx, hono 5 | `@najimu/cards/hono`   |

- `@najimu/ui`, `@najimu/core` and `@najimu/theme` come with it. Put the `UiProvider` of one of them around the app
  once: it hands the language and the theme to all packages.
- The parts speak English. Give the provider the words of each package for another language:
  `words={{ ja: [ja, cardsJa] }}`, with `ja` from `@najimu/ui` and `cardsJa` from here. Chinese is `cardsZhHans`.
- The styles come with the parts where a bundler builds the app, and with the provider where hono/jsx draws on a
  server. A page that no bundler makes links `@najimu/ui/styles.css` and then `@najimu/cards/styles.css`.

## License

MIT
