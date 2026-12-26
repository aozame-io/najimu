# @najimu/organization

The screens on which people manage an organization, in the look of [Najimu](https://github.com/aozame-io/najimu/tree/main/packages/ui),
for React, Preact and hono/jsx: its members and their roles, invitations, what each role may do, its teams as a chart, and a
switch between organizations.

This is an early version: names and props can still change.

```sh
bun add @najimu/organization   # or npm i, pnpm add, yarn add
```

| Framework        | Import from                   |
| ---------------- | ----------------------------- |
| React 19         | `@najimu/organization/react`  |
| Preact 11        | `@najimu/organization/preact` |
| hono/jsx, hono 5 | `@najimu/organization/hono`   |

- The parts show and ask. Who may do what is decided by your server, which has to check every request again.
- `@najimu/ui`, `@najimu/core` and `@najimu/theme` come with it. Put the `UiProvider` of one of them around the app
  once: it hands the language and the theme to all packages.
- The parts speak English. Give the provider the words of each package for another language:
  `words={{ ja: [ja, organizationJa] }}`, with `ja` from `@najimu/ui` and `organizationJa` from here. Chinese is
  `organizationZhHans`.
- The styles come with the parts where a bundler builds the app, and with the provider where hono/jsx draws on a
  server. A page that no bundler makes links `@najimu/ui/styles.css` and then `@najimu/organization/styles.css`.

## License

MIT
