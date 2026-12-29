# Hono で Najimu を使う

サーバーでは、`hono/jsx` が部品を HTML にし、`UiProvider` がスタイルをページに書きます。ブラウザーの JavaScript がまったく要らないページも多くあります。
このページでは Cloudflare Workers を使います。部品の使い方は、Bun、Deno、Node.js でも同じです。

```sh
bun create hono my-app --template cloudflare-workers
cd my-app
bun add @najimu/ui
```

Hono 5 以上が要ります。このページは Hono 5.0 と Vite 8.4 で、手元のコンピューターの Workers ランタイムを使って確かめました。

テンプレートのページは `src/index.ts` にあります。JSX を書けるように `src/index.tsx` に名前を変え、`cloudflare.config.ts` に書いてある名前も直してください。JSX に要る
`"jsx": "react-jsx"` と `"jsxImportSource": "hono/jsx"` は、テンプレートの `tsconfig.json` に入っています。

## JavaScript を使わないページ {#a-page-without-javascript}

どのページにも共通の部分を `src/page.tsx` に書きます。

```tsx nocheck
import { UiProvider } from '@najimu/ui/hono';
import type { Child } from 'hono/jsx';

const css = `body {
  margin: 0;
  font: var(--najimu-text-m) / 1.45 var(--najimu-font);
  color: var(--najimu-text);
  background: var(--najimu-bg);
}`;

export function Page({ title, children }: { title: string; children?: Child }) {
  return (
    <html lang="en" data-najimu-theme="system">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width" />
        <title>{title}</title>
        <style dangerouslySetInnerHTML={{ __html: css }} />
      </head>
      <body>
        <UiProvider locale="en-US" theme="system">
          {children}
        </UiProvider>
      </body>
    </html>
  );
}
```

ページは `src/index.tsx` に書きます。

```tsx nocheck
import {
  Button,
  Dialog,
  DialogActions,
  FormField,
  Heading,
  Stack,
  TextField,
} from '@najimu/ui/hono';
import { Hono } from 'hono';

import { Page } from './page';

const app = new Hono();

app.get('/', (c) =>
  c.html(
    <Page title="Your team">
      <Stack>
        <Heading level={1}>Your team</Heading>
        <form method="post" action="/invite">
          <Stack>
            <FormField label="Email">
              {(control) => <TextField {...control} type="email" name="email" required />}
            </FormField>
            <Button type="submit" emphasis="strong">
              Invite
            </Button>
          </Stack>
        </form>
        <Button opens="leave" tone="danger">
          Leave…
        </Button>
        <Dialog id="leave" title="Leave the team?">
          <DialogActions>
            <Button closes="leave">Cancel</Button>
          </DialogActions>
        </Dialog>
      </Stack>
    </Page>,
  ),
);

app.post('/invite', async (c) => {
  const form = await c.req.formData();
  return c.html(
    <Page title="Invited">
      <Heading level={1}>Invited {String(form.get('email'))}</Heading>
    </Page>,
  );
});

export default app;
```

フォームの送信もダイアログの開閉も、ブラウザーの機能だけで動きます。`Disclosure`、`Accordion`、リンクも同じです。

`UiProvider` は、全部の部品のスタイルをページごとに書きます。大きさは約 190 KB で、gzip で圧縮すると 26 KB です。Content-Security-Policy を厳しくしているなら、
`style-src` の nonce を渡します（例: `<UiProvider nonce={nonce}>`）。

## JavaScript が要る部分 {#a-part-that-needs-javascript}

`ComboBox`、`Calendar`、`DatePicker` のように状態を持つ部品は、ブラウザーで `hono/jsx/dom` を使って動かします。ビルドするとスクリプトの名前が変わるので、`vite-ssr-components` という
パッケージを使って読み込みます。

```sh
bun add -d vite-ssr-components
```

`vite.config.ts` に足します。

```ts nocheck
import { cloudflare } from '@cloudflare/vite-plugin';
import { defineConfig } from 'vite';
import ssr from 'vite-ssr-components/plugin';

export default defineConfig({
  plugins: [cloudflare(), ssr()],
});
```

`src/page.tsx` の `<head>` に、スクリプトの読み込みを書き足します。

```tsx nocheck
import { Script, ViteClient } from 'vite-ssr-components/hono';

<head>
  <ViteClient />
  <Script src="/src/client.tsx" />
</head>;
```

ページに `<div id="day" />` と書いて場所を空け、`src/client.tsx` で中身を描きます。

```tsx nocheck
import { DatePicker, UiProvider } from '@najimu/ui/hono';
import { useState } from 'hono/jsx';
import { render } from 'hono/jsx/dom';

function Day() {
  const [day, setDay] = useState<string | undefined>('2026-12-29');
  return (
    <UiProvider locale="en-US" page={false}>
      <DatePicker aria-label="First day" value={day} onChange={setDay} />
    </UiProvider>
  );
}

const place = document.querySelector('#day');
if (place instanceof HTMLElement) render(<Day />, place);
```

ここは独立したアプリなので、`UiProvider` も別に要ります。`page={false}` を付けて `theme` を渡さないと、ページのテーマに従います。ブラウザーの型を使うので、
`tsconfig.json` の `lib` に `"DOM"` と `"DOM.Iterable"` を足してください。

## React と違うところ {#what-differs-from-react}

- hono/jsx の `hydrateRoot` は、サーバーが送ったものを描き直します。それより前に開いたダイアログや、打った文字は消えます。動きの
  ある所は小さく分けて、それぞれを 1 つのルートにしてください
- `Select` は、`value` や `defaultValue` に合う `<option>` を、中に直接書いたものから探します。自分で作った部品が描く `<option>` には、`selected` を付けてください
- 文字の入力は、`onChange` ではなく `onInput` で受け取ります

## うまくいかないとき {#if-something-is-wrong}

- **ページにスタイルがない**: `UiProvider` で包んでいないか、Content-Security-Policy がスタイルを止めています。止められているなら `nonce` を渡してください
- **`DatePicker` や `ComboBox` が開かない**: サーバーで描いただけになっています。上のように、ブラウザーで描いてください

<!-- translated from: 87b44a8e53f2 -->
