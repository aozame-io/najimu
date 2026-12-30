# Najimu

<img src="apps/site/logo.svg" width="64" height="64" alt="">

Najimu - React、Preact、Hono のための UI 部品

**[ガイド](https://aozame-io.github.io/najimu/ja/)** · [部品の一覧](https://aozame-io.github.io/najimu/ja/components/) · [サンプルアプリ](https://aozame-io.github.io/najimu/apps/?lang=ja) · [カタログ](https://aozame-io.github.io/najimu/catalog/) · [English](README.md)

![同じ部品で作った 2 つのサンプルアプリ。暖かい色のカフェと、暗い色の工場の監視画面](.github/images/samples.webp)

- **1 つのソースから 3 つのフレームワークへ**: React、Preact、hono/jsx のどれでも、props も見た目も同じです
- **はじめからアクセシブル**: キーボードと読み上げで使えるように作り、Chrome、Firefox、Safari で試験しています
- **軽い**: アプリに入るのは、使った部品とその CSS だけです
- **自分のものにできる**: いくつかのトークンで、全部の部品の色、角の丸み、書体が変わります

まだ早い段階の版なので、名前や props が変わることがあります。直し方は[アップグレード](https://aozame-io.github.io/najimu/ja/upgrading)にあります。

## はじめる

```sh
bun add @najimu/ui   # npm i、pnpm add、yarn add でも
```

```tsx
import { Button, FormField, TextField } from '@najimu/ui/react';

export function Invite() {
  return (
    <form>
      <FormField label="Name">{(control) => <TextField {...control} name="name" />}</FormField>
      <Button type="submit" emphasis="strong">
        Invite
      </Button>
    </form>
  );
}
```

Preact と Hono では、`@najimu/ui/preact` と `@najimu/ui/hono` から読み込みます。`UiProvider`、リセット CSS、使えるフレームワークと
ブラウザーの版は[インストール](https://aozame-io.github.io/najimu/ja/install)にあります。部品の言葉を日本語にするには、`UiProvider` に
[`words={{ ja }}`](https://aozame-io.github.io/najimu/ja/languages#words) も渡します。

- [React](https://aozame-io.github.io/najimu/ja/frameworks/react)、[Next.js](https://aozame-io.github.io/najimu/ja/frameworks/nextjs)、[Astro](https://aozame-io.github.io/najimu/ja/frameworks/astro)、[Preact](https://aozame-io.github.io/najimu/ja/frameworks/preact)、
  [Hono](https://aozame-io.github.io/najimu/ja/frameworks/hono)、[フレームワークなし](https://aozame-io.github.io/najimu/ja/without-a-framework)
- [AI アシスタントと使う](https://aozame-io.github.io/najimu/ja/ai): `llms.txt` と、`AGENTS.md` に書く文

## パッケージ

使うものだけを入れます。

| パッケージ                                      | 中身                                                                  |
| ----------------------------------------------- | --------------------------------------------------------------------- |
| [`@najimu/ui`](packages/ui)                     | ボタン・入力・メニュー・表・レイアウトなど、どの画面でも使う部品      |
| [`@najimu/icons`](packages/icons)               | アイコン                                                              |
| [`@najimu/charts`](packages/charts)             | グラフ                                                                |
| [`@najimu/maps`](packages/maps)                 | 世界地図と国ごとの地図                                                |
| [`@najimu/street-map`](packages/street-map)     | 拡大して道まで見る地図                                                |
| [`@najimu/markdown`](packages/markdown)         | Markdown の表示とエディター                                           |
| [`@najimu/code`](packages/code)                 | コードと差分のビューアー                                              |
| [`@najimu/pdf`](packages/pdf)                   | PDF ビューアー                                                        |
| [`@najimu/office`](packages/office)             | Excel と Word のビューアー                                            |
| [`@najimu/model`](packages/model)               | 3D モデルと VRM のビューアー                                          |
| [`@najimu/chat`](packages/chat)                 | チャット・AI との会話・絵文字・音声入力・ビデオ通話                   |
| [`@najimu/media`](packages/media)               | 動画・音楽・カメラ・録音・画像の切り抜き                              |
| [`@najimu/heic`](packages/heic)                 | iPhone の写真（HEIC）を、開けないブラウザーでも表示する変換           |
| [`@najimu/files`](packages/files)               | ファイルの一覧・アップロード・プレビュー・コメント                    |
| [`@najimu/dashboard`](packages/dashboard)       | ダッシュボード・予定表・大きな表                                      |
| [`@najimu/organization`](packages/organization) | 組織の管理（メンバー・招待・役割と権限・チーム・組織の切り替え）      |
| [`@najimu/cards`](packages/cards)               | 会員証・支払いカード・チケット                                        |
| [`@najimu/barcode`](packages/barcode)           | QR コードとバーコードの表示と読み取り                                 |
| [`@najimu/devtools`](packages/devtools)         | 画面の枠・色の確認・スクリーンショットなど、開発の道具の部品          |
| [`@najimu/docs`](packages/docs)                 | Markdown のフォルダと設定 1 つから作る、ドキュメントのサイト          |
| [`@najimu/core`](packages/core)                 | 言語・明暗・見た目を伝える `UiProvider`。ほかのパッケージが連れてくる |
| [`@najimu/theme`](packages/theme)               | 色・余白・文字の値（CSS だけ）。ほかのパッケージが連れてくる          |

版ごとの違いは[新しくなったこと](https://aozame-io.github.io/najimu/ja/whats-new)にあります。

- `core` と `theme` は、ほかのパッケージの依存として入ります。地図やグラフだけを使うアプリに `ui` は入りません。
- 版は全部そろえます。それぞれが、ほかの `@najimu/*` を同じ版で名指しするので、アプリの `core` は 1 つになります。

## 参加する

質問、不具合、ほしいものは [issue](https://github.com/aozame-io/najimu/issues) にどうぞ。日本語でも英語でもかまいません。コードを直すときは
[CONTRIBUTING.md](CONTRIBUTING.md) を見てください。

[MIT](LICENSE)
