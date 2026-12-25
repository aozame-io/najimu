# najimu

Najimu - UI components for React, Preact, and Hono

| パッケージ                          | 中身                                                           |
| ----------------------------------- | -------------------------------------------------------------- |
| [`@najimu/charts`](packages/charts) | グラフ（React・Preact・hono/jsx）。[ガイド](docs/ja/charts.md) |

ほかの部品（`@soroe/ui` など）はまだ [aozame-io/soroe](https://github.com/aozame-io/soroe) にあります。グラフは、色と文字のトークンと
`UiProvider` を npm の `@soroe/ui` から取ります。

## 開発

[mise](https://mise.jdx.dev/) を使います。ツール、依存関係、git フックは `mise install` でそろいます。

```sh
mise install
mise run check   # CI と同じ検査
mise run fmt     # 整形と、自動で直せる指摘の修正
mise run pack    # npm に出す形を dist/ に書き出して確かめる
```

npm への公開の手順は [docs/RELEASE.md](docs/RELEASE.md) にあります。

lint や整形の決まりは [`@aozame/dev-tools`](https://github.com/aozame-io/dev-tools) のものです。このリポジトリだけの設定は、
ルートの各設定ファイルに書きます。
