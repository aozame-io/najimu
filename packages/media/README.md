# @najimu/media

Pictures, video and sound in the look of [Najimu UI](https://github.com/aozame-io/najimu/tree/main/packages/ui),
for React, Preact and hono/jsx: a gallery, a carousel, players with a
list of tracks, a recorder, a camera for photos, and tools to cut a picture or set an avatar.

This is an early version: names and props can still change. It is not on npm yet.

```sh
bun add @najimu/media   # or npm i, pnpm add, yarn add
```

```tsx
import { Video } from '@najimu/media/react';

export const Tour = () => <Video src="/tour.mp4" title="A tour" />;
```

| Framework        | Import from            |
| ---------------- | ---------------------- |
| React 19         | `@najimu/media/react`  |
| Preact 11        | `@najimu/media/preact` |
| hono/jsx, hono 5 | `@najimu/media/hono`   |

- `@najimu/ui`, `@najimu/core` and `@najimu/theme` come with it. Put the `UiProvider` of one of them around the app
  once: it hands the language and the theme to all packages.
- The parts speak English. Give the provider the words of each package for another language:
  `words={{ ja: [ja, mediaJa] }}`, with `ja` from `@najimu/ui` and `mediaJa` from here. Chinese is `mediaZhHans`.
- The styles come with the parts where a bundler builds the app, and with the provider where hono/jsx draws on a
  server. A page that no bundler makes links `@najimu/ui/styles.css` and then `@najimu/media/styles.css`.

## License

MIT
