# Najimu のインストール

```sh
bun add @najimu/ui
```

npm、pnpm、Yarn でも入ります（例: `npm install @najimu/ui`）。

読み込み元はフレームワークごとに分かれています。使うフレームワークのものだけを読み込んでください。

- `@najimu/ui/react`: React 19 以上
- `@najimu/ui/preact`: Preact 11 以上
- `@najimu/ui/hono`: Hono 5 以上

## パッケージ {#packages}

`@najimu/ui` に入っているのは、どのアプリでも使う部品です。ほかは用途ごとのパッケージに分かれているので、使うものだけを `@najimu/ui` と
一緒にインストールしてください。バージョンは全部同じなので、更新するときはそろえます。

| パッケージ             | 入っているもの                                                            |
| ---------------------- | ------------------------------------------------------------------------- |
| `@najimu/ui`           | ボタン、入力欄、ダイアログ、メニュー、表、日付、色、レイアウト            |
| `@najimu/icons`        | アイコン                                                                  |
| `@najimu/chat`         | メッセージ、アシスタントの返事、リアクション、絵文字、音声、ビデオ通話    |
| `@najimu/media`        | 画像、動画、音楽、録音、カメラ、切り抜き                                  |
| `@najimu/files`        | ファイルの一覧、アップロード、プレビュー、CSV と JSON、フォント、コメント |
| `@najimu/dashboard`    | ダッシュボード、ボード、予定表、編集できる表                              |
| `@najimu/organization` | メンバー、招待、役割と権限、チーム、組織の切り替え                        |
| `@najimu/cards`        | 会員証、支払いカード、チケット                                            |
| `@najimu/barcode`      | QR コードとバーコードの表示と読み取り                                     |
| `@najimu/devtools`     | コードの実行、フレーム、端末の枠、ページを調べるツール                    |
| `@najimu/docs`         | Markdown から作るドキュメントのサイト                                     |
| `@najimu/charts`       | グラフ                                                                    |
| `@najimu/maps`         | 世界と国の地図                                                            |
| `@najimu/street-map`   | 道まで見られる地図                                                        |
| `@najimu/markdown`     | Markdown の表示とエディター                                               |
| `@najimu/code`         | コードと変更点                                                            |
| `@najimu/pdf`          | PDF ファイル                                                              |
| `@najimu/office`       | Excel と Word のファイル                                                  |
| `@najimu/model`        | 3D モデル                                                                 |

`@najimu/theme`（色、大きさ、書体の CSS）と `@najimu/core`（`UiProvider`）は、自動で一緒に入ります。

## アプリに組み込む {#set-up-your-app}

`UiProvider` を `<body>` の中に 1 つ置いて、アプリ全体を包みます。

```tsx file=src/main.tsx
import { UiProvider } from '@najimu/ui/react';
import { createRoot } from 'react-dom/client';

import './app.css';
import Hello from './Hello';

createRoot(document.querySelector('#root')!).render(
  <UiProvider locale="en-US">
    <Hello />
  </UiProvider>,
);
```

アプリの[言語と国](./languages.md)と[テーマ](./theming.md#light-and-dark)も、ここに渡します。渡さなければ、部品の言葉は英語で、
テーマはライトになります。

スタイルは部品と一緒に入り、バンドラーが足すのは使っている部品の分だけです。そのために、部品は名前を挙げて import して
ください。`import * as ui` や `export *` で読み込むと、Bun は全部の部品のスタイルを足します。esbuild は、どう書いても全部を足します。Hono がサーバーでページを描くときは、
`UiProvider` がスタイルをページに書きます。

<!-- props: UiProvider -->

ページそのものには [`AppLayout`](./components/layout.md#the-page-around-an-app) があります。上のバーと横のメニューが付いていて、文字と背景も決めてくれます。使わないときは、
自分の CSS に書いてください。

```css file=src/app.css
body {
  margin: 0;
  font: var(--najimu-text-m) / 1.45 var(--najimu-font);
  color: var(--najimu-text);
  background: var(--najimu-bg);
}
```

部品のスタイルはカスケードレイヤー `najimu` に入っています。レイヤーの外の CSS は、セレクターが何であってもこれより優先されます。変えるために
`!important` を付ける必要はありません。

そのため、リセット CSS の `button { font: inherit; color: inherit }` のように全部の要素に当たる指定も部品より優先され、タブやツールの
ボタンから文字の太さと色が消えます。こうした指定は、`najimu` の中のレイヤーに入れてください。CSS を読み込む順番に関係なく部品のスタイルが
優先されるようになり、それ以外の自分の CSS は、これまでどおり部品より優先されます。

```css
@layer najimu.reset {
  button,
  input,
  select,
  textarea {
    font: inherit;
    color: inherit;
  }
}
```

パッケージのリセット CSS は、`@import url('…') layer(najimu.reset);` で同じレイヤーに入ります。

## React {#react}

```tsx file=src/Hello.tsx live
import { Button, Notice, Stack } from '@najimu/ui/react';
import { useState } from 'react';

export default function Hello() {
  const [saved, setSaved] = useState(false);
  return (
    <Stack>
      <Stack row>
        <Button emphasis="strong" onClick={() => setSaved(true)}>
          Save
        </Button>
      </Stack>
      {saved ? <Notice tone="success">Everything is saved.</Notice> : null}
    </Stack>
  );
}
```

### Next.js とサーバーコンポーネント {#nextjs-and-server-components}

React の部品には `'use client'` が付いているので、サーバーコンポーネントから部品をそのまま描けます。ただし、関数はサーバー
コンポーネントからクライアントコンポーネントに渡せません。`onClick` も、`FormField` と `Tooltip` が子として受け取る関数も同じです。こうした関数を渡す
部品は、`'use client'` で始まる自分のファイルに置いてください。

そこで、`UiProvider` も自分のファイル `app/providers.tsx` に置きます。`navigate` を渡すと、部品の中のリンクが、読み込み直さずにページを
移動します。

```tsx nocheck
'use client';

import { Toasts, UiProvider } from '@najimu/ui/react';
import { useRouter } from 'next/navigation';

export function Providers({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  return (
    <UiProvider navigate={router.push}>
      <Toasts>{children}</Toasts>
    </UiProvider>
  );
}
```

これを、ルートレイアウトの `app/layout.tsx` に置きます。

```tsx nocheck
import './app.css';
import { Providers } from './providers';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

## Preact {#preact}

部品も props も同じで、読み込み元だけが違います。

```tsx nocheck
import { Button, Notice, Stack } from '@najimu/ui/preact';
import { useState } from 'preact/hooks';

export function Hello() {
  const [saved, setSaved] = useState(false);
  return (
    <Stack>
      <Button emphasis="strong" onClick={() => setSaved(true)}>
        Save
      </Button>
      {saved ? <Notice tone="success">Everything is saved.</Notice> : null}
    </Stack>
  );
}
```

`preact/compat` は要りません。文字の入力は `onInput` で受け取ります。Preact の `onChange` は、欄から離れるまで呼ばれません。

## hono/jsx {#honojsx}

サーバーでは、Hono が部品を HTML にし、`UiProvider` がスタイルを足します。

```tsx nocheck
/** @jsxImportSource hono/jsx */
import { Button, Dialog, DialogActions, Heading, UiProvider } from '@najimu/ui/hono';
import { Hono } from 'hono';

const app = new Hono();

app.get('/', (c) =>
  c.html(
    <html lang="en">
      <head>
        <title>Report</title>
      </head>
      <body>
        <UiProvider>
          <Heading level={1}>Report</Heading>
          <Button opens="delete">Delete…</Button>
          <Dialog id="delete" title="Delete the report?">
            <form method="post" action="/delete">
              <DialogActions>
                <Button closes="delete">Cancel</Button>
                <Button type="submit" tone="danger">
                  Delete
                </Button>
              </DialogActions>
            </form>
          </Dialog>
        </UiProvider>
      </body>
    </html>,
  ),
);

export default app;
```

Content-Security-Policy を厳しくしているなら、`style-src` の nonce を渡します（例: `<UiProvider nonce={nonce}>`）。

このページにはクライアントの JavaScript がありませんが、ダイアログは開閉できます。ブラウザーの機能だからです。`Disclosure`、
`Accordion`、リンク、ふつうの入力欄も同じです。`ComboBox`、`Calendar`、`DatePicker` のように状態を持つ部品は、ブラウザーで `hono/jsx/dom` が要ります。

ほかのフレームワークと違うことが 2 つあります。

- hono/jsx の `hydrateRoot` は、サーバーが送ったものを描き直します。それより前に開いたダイアログや、打った文字は消えます。動きの
  ある所は小さく分けて、それぞれを 1 つのルートにしてください
- `Select` は、`value` や `defaultValue` に合う `<option>` を、中に直接書いたものから探します。自分で作った部品が描く `<option>` には、`selected` を付けてください

## バンドラーを通らないページ {#pages-without-a-bundler}

React や Preact をサーバーだけで描き、ブラウザー向けのバンドラーを使わないページには、スタイルを読み込む仕組みがありません。そうしたページでは、全部を 1 つに
まとめた `@najimu/ui/styles.css` をリンクします。ほかのページではリンクしないでください。スタイルが二重に読み込まれます。

## ブラウザー {#browsers}

ダイアログを開くボタンは、ブラウザーの `command` と `commandfor` という属性を使います。主なブラウザーは、次のバージョンから
対応しています。

- Chrome と Edge 135（2025 年 4 月）
- Firefox 144（2025 年 10 月）
- Safari 26.2（2025 年 12 月）

Najimu は最新の Chrome、Edge、Firefox、Safari に向けて作っています。これより古いブラウザーでは、invoker commands のポリフィルをアプリより先に
読み込むか、`Dialog` の `open` を自分の状態で持ってください。

自動テストは Chrome だけで実行しています。

## 動いているか確かめる {#check-that-it-works}

`Button` を 1 つ描いてみてください。ブラウザーの素のボタンに見えるなら、スタイルが入っていません。Hono なら `UiProvider` があるか、
ほかのフレームワークなら、パッケージが読み込む CSS をバンドラーが扱えるかを見てください。ダークテーマでページが白いままなら、`body` の指定がありません。

<!-- translated from: 042faf888881 -->
