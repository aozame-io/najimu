# @najimu/barcode

QR codes and barcodes in the look of [Najimu UI](https://github.com/aozame-io/najimu/tree/main/packages/ui),
for React, Preact and hono/jsx: drawn as SVG, and read with the camera.

This is an early version: names and props can still change. It is not on npm yet.

```sh
bun add @najimu/barcode   # or npm i, pnpm add, yarn add
```

```tsx
import { QrCode } from '@najimu/barcode/react';

export const Link = () => <QrCode label="The address of the shop" value="https://example.com" />;
```

| Framework        | Import from              |
| ---------------- | ------------------------ |
| React 19         | `@najimu/barcode/react`  |
| Preact 11        | `@najimu/barcode/preact` |
| hono/jsx, hono 5 | `@najimu/barcode/hono`   |

- `@najimu/ui`, `@najimu/core` and `@najimu/theme` come with it. Put the `UiProvider` of one of them around the app
  once: it hands the language and the theme to all packages.
- The parts speak English. Give the provider the words of each package for another language:
  `words={{ ja: [ja, barcodeJa] }}`, with `ja` from `@najimu/ui` and `barcodeJa` from here. Chinese is `barcodeZhHans`.
- The styles come with the parts where a bundler builds the app, and with the provider where hono/jsx draws on a
  server. A page that no bundler makes links `@najimu/ui/styles.css` and then `@najimu/barcode/styles.css`.

## License

MIT
