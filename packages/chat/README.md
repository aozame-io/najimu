# @najimu/chat

Chat parts in the look of [Najimu UI](https://github.com/aozame-io/najimu/tree/main/packages/ui),
for React, Preact and hono/jsx: the messages and the field to write one, a list of
conversations, the answers of an assistant, a conversation by voice, reactions and an emoji picker.

This is an early version: names and props can still change. It is not on npm yet.

```sh
bun add @najimu/chat   # or npm i, pnpm add, yarn add
```

```tsx
import { ChatInput, ChatMessage } from '@najimu/chat/react';

export function Talk() {
  return (
    <>
      <ChatMessage name="Ada">Hello!</ChatMessage>
      <ChatInput label="Message" sendLabel="Send" onSend={(text) => console.log(text)} />
    </>
  );
}
```

| Framework        | Import from           |
| ---------------- | --------------------- |
| React 19         | `@najimu/chat/react`  |
| Preact 11        | `@najimu/chat/preact` |
| hono/jsx, hono 5 | `@najimu/chat/hono`   |

- `@najimu/ui`, `@najimu/core` and `@najimu/theme` come with it. Put the `UiProvider` of one of them around the app
  once: it hands the language and the theme to all packages.
- The parts speak English. Give the provider the words of each package for another language:
  `words={{ ja: [ja, chatJa] }}`, with `ja` from `@najimu/ui` and `chatJa` from here. Chinese is `chatZhHans`.
- The styles come with the parts where a bundler builds the app, and with the provider where hono/jsx draws on a
  server. A page that no bundler makes links `@najimu/ui/styles.css` and then `@najimu/chat/styles.css`.

## License

MIT

The names and search words of the emoji picker (`emoji/`) are data of the Unicode Consortium (emoji-test.txt of Emoji 17.0, the
annotations of CLDR 49) under the Unicode License v3: `emoji/LICENSE-UNICODE.txt`.
