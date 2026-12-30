# Contributing

Thank you for helping. Issues and pull requests are fine in English or Japanese. The notes for developers below are in Japanese; ask in an issue when
something is unclear.

- **A bug**: open an issue with the smallest code that shows it, the version, the framework and the browser
- **An idea**: open an issue first and say what you want to do with it, before you write the code
- **A typo or a small fix**: open a pull request right away
- **Something about security**: do not open an issue. Use [Report a vulnerability](https://github.com/aozame-io/najimu/security/advisories/new)

A pull request needs a test that fails without it. When it adds a component or a prop, it needs the guide too, and `mise run check` says what is missing.
You can leave the translations to us.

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
