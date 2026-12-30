# @najimu/heic

Shows HEIC, the format of the photos of an iPhone, in the browsers that do not open it. For the components of
[Najimu](https://github.com/aozame-io/najimu/tree/main/packages/ui), and for any other script: it has no framework in it.

This is an early version: names and props can still change.

```sh
bun add @najimu/heic@alpha   # or npm i, pnpm add, yarn add
```

Until 0.2.1 is out, `@alpha` is needed: without it an empty package is installed. Take all other `@najimu` packages of the app
with `@alpha` too.

```tsx
import { decodeHeic } from '@najimu/heic';
import { UiProvider } from '@najimu/ui/react';

export const App = () => <UiProvider decodeImage={decodeHeic}>…</UiProvider>;
```

Now `Image`, `Avatar`, `AvatarUpload` and the other components that show pictures show HEIC too. Without the components:

```ts
const picture = await decodeHeic('/photo.heic'); // a Blob: JPEG, or WebP where parts can be seen through
```

- It is asked only for a picture that the browser failed to show. What reads the file, about 500 KB with gzip, loads with
  the first HEIC
- The file is read in the browser, away from the page where it can be, and goes nowhere. The picture is upright, no side
  is longer than 4,096 pixels, and the place and the time of the photo are not in it
- It needs WebAssembly with SIMD: Chrome 96, Firefox 113, Safari 16.4 or newer
- A photo from another site needs the CORS headers of that site, as every `fetch` does
- With a Content Security Policy: `script-src 'wasm-unsafe-eval'`, `img-src blob:`, and in `connect-src` the places of the
  photos, with `blob:` for files a person has chosen

## License

MIT. The file is read by [heifer](https://www.npmjs.com/package/heifer-js) (MIT or Apache-2.0).

The pictures in a HEIC file are HEVC, and there are patents on HEVC. These licenses say nothing about them. Whether you need a
patent license depends on your product and your country.
