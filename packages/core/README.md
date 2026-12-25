# @najimu/core

What the packages of [Najimu UI](https://github.com/aozame-io/najimu/tree/main/packages/ui) share: the provider for the language, the
theme and the look of an app, for React, Preact and hono/jsx. It comes with each of them, so an app rarely names it itself.

This is an early version: names and props can still change. It is not on npm yet.

Take it from here when an app has only parts that need no `@najimu/ui`, such as a map:

```tsx
import { UiProvider } from '@najimu/core/react';
import { WorldMap } from '@najimu/maps/react';

export const Users = () => (
  <UiProvider locale="ja-JP" theme="system">
    <WorldMap
      label="Users"
      data={[{ country: 'JP', users: 12 }]}
      value="users"
      valueLabel="Users"
    />
  </UiProvider>
);
```

| Framework        | Import from           |
| ---------------- | --------------------- |
| React 19         | `@najimu/core/react`  |
| Preact 11        | `@najimu/core/preact` |
| hono/jsx, hono 5 | `@najimu/core/hono`   |

- `UiProvider` goes around the app once, inside `<body>`. `@najimu/ui` passes on the same one.
- `useUi()` gives `{ locale, theme, setLocale, setTheme }`, and `useLocale()` the language alone.
- An app must have one version of it: a provider does not reach the parts that use another. All packages of Najimu UI name
  their own version of it, so keep them on the same one.
- `@najimu/core/<framework>/internal` is for these packages. It may change in any release.

## License

MIT
