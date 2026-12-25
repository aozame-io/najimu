# najimu

Najimu UI - React component library

| パッケージ                          | 中身                                                           |
| ----------------------------------- | -------------------------------------------------------------- |
| [`@najimu/charts`](packages/charts) | グラフ（React・Preact・hono/jsx）。[ガイド](docs/ja/charts.md) |

ほかの部品（`@soroe/ui` など）はまだ [aozame-io/soroe](https://github.com/aozame-io/soroe) にあります。グラフは、色と文字のトークンと
`UiProvider` を npm の `@soroe/ui` から取ります。

## 開発

Bun 1.5.0 を使います。

```sh
bun install
bun run check   # 整形・lint・型・テスト
bun run fmt     # 整形
bun run pack    # npm に出す形を dist/charts に書き出す
```
