# najimu

<img src="apps/site/logo.svg" width="64" height="64" alt="">

Najimu - UI components for React, Preact, and Hono

使うものだけを入れます。部品は 1 つのソースから 3 つのフレームワーク用に作るので、props も見た目も同じです。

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

使い方は[ガイド](docs/ja/README.md)にあります（[英語](docs/README.md)・[中国語](docs/zh/README.md)）。版ごとの違いは [Releases](https://github.com/aozame-io/najimu/releases) にあります。

- `core` と `theme` は、ほかのパッケージの依存として入ります。地図やグラフだけを使うアプリに `ui` は入りません。
- 版は全部そろえます。それぞれが、ほかの `@najimu/*` を同じ版で名指しするので、アプリの `core` は 1 つになります。

## 開発

[mise](https://mise.jdx.dev/) を使います。ツール、依存関係、git フックは `mise install` でそろいます。試験には Chrome か Chromium
が要ります。

```sh
mise install
mise run check   # CI と同じ検査
mise run fmt     # 整形と、自動で直せる指摘の修正
mise run pack    # 全部を npm に出す形で dist/ に書き出して確かめる。1 つだけなら bun packages/ui/pack.ts dist/ui
mise run test:e2e   # 部品をブラウザーで人のように操作する試験（Preact と React）

mise run dev:samples   # サンプルアプリ（apps/samples/）を開く
mise run dev:catalog   # カタログ（apps/catalog）を開く
mise run catalog:compare   # カタログを、分かれる前の main と見くらべられる形で作る。catalog:compare:open で開く
mise run site:dev      # ガイドのサイト（docs/ と apps/site/）を開く
mise run site:build    # ガイドとカタログとサンプルアプリを、公開する形にビルドする
```

- パッケージの間の依存に輪は作りません。ほかのパッケージの中身は `internal.ts` から読みます。
- PR を出すと、その PR のカタログを main と見くらべられるページが公開され、リンクが PR のコメントに付きます
  （[`preview.yml`](.github/workflows/preview.yml)）。フォークからの PR では公開しません。
- npm の形を作る仕組みは [`scripts/library`](scripts/library)、それを入れて試す仕組みは [`tests/support/packed.ts`](tests/support/packed.ts) です。
- npm への公開の手順は [docs/RELEASE.md](docs/RELEASE.md) にあります。
- ガイドとカタログは、main に入ると GitHub Pages に出ます（[`site.yml`](.github/workflows/site.yml)）。ガイドの訳の決まりは
  [`docs/_translations.md`](docs/_translations.md) にあります。

lint や整形の決まりは [`@aozame/dev-tools`](https://github.com/aozame-io/dev-tools) のものです。このリポジトリだけの設定は、
ルートの各設定ファイルに書きます。
