# Najimu のインストール

```sh
bun add @najimu/ui
```

npm、pnpm、Yarn でも入ります（例: `npm install @najimu/ui`）。

読み込み元はフレームワークごとに分かれています。使うフレームワークのものだけを読み込んでください。

- `@najimu/ui/react`: React 19 以上
- `@najimu/ui/preact`: Preact 11 以上
- `@najimu/ui/hono`: Hono 5 以上

これより古いバージョンでは、エラーで止まります。npm では一緒にインストールできません。Bun ではインストールできますが、Hono はビルドのときに、
React と Preact はアプリが動き始めたときに止まります。

## パッケージ {#packages}

`@najimu/ui` に入っているのは、どのアプリでも使う部品です。ほかは用途ごとのパッケージに分かれているので、使うものだけを `@najimu/ui` と
一緒にインストールしてください。バージョンは全部同じなので、更新するときはそろえます。

| パッケージ             | 入っているもの                                                                                       |
| ---------------------- | ---------------------------------------------------------------------------------------------------- |
| `@najimu/ui`           | ボタン、入力欄、ダイアログ、メニュー、表、日付、色、レイアウト                                       |
| `@najimu/icons`        | アイコン                                                                                             |
| `@najimu/chat`         | メッセージ、アシスタントの返事、リアクション、絵文字、音声、ビデオ通話                               |
| `@najimu/media`        | 画像、動画、音楽、録音、カメラ、切り抜き                                                             |
| `@najimu/heic`         | iPhone の写真（HEIC）を、開けないブラウザーでも表示する変換                                          |
| `@najimu/files`        | ファイルの一覧、アップロード、プレビュー、CSV と JSON、フォント、コメント                            |
| `@najimu/dashboard`    | ダッシュボード、ボード、予定表、編集できる表                                                         |
| `@najimu/organization` | メンバー、招待、役割と権限、チーム、組織の切り替え                                                   |
| `@najimu/cards`        | 会員証、支払いカード、チケット                                                                       |
| `@najimu/barcode`      | QR コードとバーコードの表示と読み取り                                                                |
| `@najimu/devtools`     | コードの実行、フレーム、端末の枠、ページを調べるツール                                               |
| `@najimu/docs`         | [Markdown から作るドキュメントのサイト](https://github.com/aozame-io/najimu/tree/main/packages/docs) |
| `@najimu/charts`       | グラフ                                                                                               |
| `@najimu/maps`         | 世界と国の地図                                                                                       |
| `@najimu/street-map`   | 道まで見られる地図                                                                                   |
| `@najimu/markdown`     | Markdown の表示とエディター                                                                          |
| `@najimu/code`         | コードと変更点                                                                                       |
| `@najimu/pdf`          | PDF ファイル                                                                                         |
| `@najimu/office`       | Excel と Word のファイル                                                                             |
| `@najimu/model`        | 3D モデル                                                                                            |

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

日本語のアプリでは、`words` で言葉も渡してください。`locale` だけで変わるのは日付と数字で、部品は `Required` のように英語のまま話します。

```tsx nocheck
import { ja, UiProvider } from '@najimu/ui/react';

<UiProvider locale="ja-JP" words={{ ja }}>
```

渡し忘れると、開発中だけコンソールに知らせが出ます。

スタイルは部品と一緒に入り、バンドラーが足すのは使っている部品の分だけです。そのために、部品は名前を挙げて import して
ください。`import * as ui` や `export *` で読み込むと、Bun は全部の部品のスタイルを足します。esbuild は、どう書いても全部を足します。Hono がサーバーでページを描くときは、
`UiProvider` がスタイルをページに書きます。

<!-- props: UiProvider Tokens -->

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

## 最初の部品 {#a-first-component}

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

## フレームワークごとの始め方 {#your-framework}

空のフォルダから最初の画面を出すまでと、そのフレームワークで気をつけることを、それぞれのページにまとめています。

- [React](./frameworks/react.md)（Vite）
- [Next.js](./frameworks/nextjs.md)（サーバーコンポーネント）
- [Astro](./frameworks/astro.md)（アイランド）
- [Preact](./frameworks/preact.md)（Vite）
- [Hono](./frameworks/hono.md)（Cloudflare Workers などのサーバーで動く hono/jsx）

どれも使わないページには、[フレームワークなしの小さな部品](./without-a-framework.md)があります。

## Tailwind CSS と一緒に使う {#with-tailwind-css}

Tailwind のリセット CSS が部品より後に来ると、ボタンの枠と余白が消えます。反対に、`rounded-full` のような Tailwind のクラスが部品より前に来ると、部品に
付けても効きません。CSS の先頭に 1 行書くと、どちらも正しい順番になります。

```css
@layer theme, base, najimu, components, utilities;
@import 'tailwindcss';
```

この CSS は、Najimu のどの import よりも**先に**読み込んでください。`src/main.tsx` やルートレイアウトの 1 行目に置きます。レイヤーの順番は、最初に名前を挙げた
ファイルで決まります。部品より後に読み込むと、この行は効きません。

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

自動テストは Chrome で実行しています。部品を操作する試験は、Firefox と、Safari のエンジンの WebKit でも実行しています。

## 動いているか確かめる {#check-that-it-works}

`Button` を 1 つ描いてみてください。ブラウザーの素のボタンに見えるなら、スタイルが入っていません。Hono なら `UiProvider` があるか、
ほかのフレームワークなら、パッケージが読み込む CSS をバンドラーが扱えるかを見てください。ダークテーマでページが白いままなら、`body` の指定がありません。

<!-- translated from: 4df81098c793 -->
