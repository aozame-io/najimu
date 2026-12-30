# AI に使わせる

Claude Code のような AI のアシスタントは、Najimu のことをほとんど知りません。どこを見ればよいかを伝えないと、無い props を書くことがあります。このページには、
プロジェクトに置く指示、AI が読みやすい形のガイド、質問に答えるサーバーをまとめています。

## 見る場所を伝える {#tell-it-where-to-look}

プロジェクトの `AGENTS.md` か `CLAUDE.md` に、次の文を入れてください。Preact や Hono を使うなら、読み込み元を書き換えます。

```md
## UI

Build the screens with Najimu: `@najimu/ui` and the other `@najimu` packages.

- The guide of the installed version is in `node_modules/@najimu/ui/docs/`. Find what fits in its
  `llms.txt`: it lists the pages with the names that they explain.
- Before you use a component or a hook, search for its name in its page there, and read the examples
  and the table of its props. Do not guess props from other libraries.
- Online, one name has a short page: https://aozame-io.github.io/najimu/alpha/parts/{name}.md, such as
  https://aozame-io.github.io/najimu/alpha/parts/DataTable.md.
- Use no prop that is neither there nor in the types of the installed package, such as
  `node_modules/@najimu/ui/react/types/`.
- Import from the entry of our framework only: `@najimu/ui/react`.
- Use the components for everything they cover, layout too (`AppLayout`, `Stack`, `Grid`, `Card`),
  and write no CSS for them. For what is left, use the `--najimu-` variables.
- Keep all `@najimu` packages at the same version.
```

## 文字だけのガイド {#the-guide-as-text}

`llms.txt` は、AI が最初に読むための、全ページの一覧です（[llmstxt.org](https://llmstxt.org)）。どのページに何が書いてあり、どの部品と関数の説明があるかが分かります。
リンクの先は Markdown のページで、props の表も付いています。日本語のものは `ja/llms.txt` にあります。

ページには長いものもあります。そこで、部品と関数には 1 つずつ、短い `parts/{name}.md` も用意しています。読み込み方、見本、props と、その中に出てくる型が
書いてあります。たとえば <https://aozame-io.github.io/najimu/alpha/parts/DataTable.md> です。

1 ページだけ渡したいときは、題名の上の「ページをコピー」を押してください。同じ Markdown が、ページの URL と版を付けてコピーされます。

| 版                                    | アドレス                                            |
| ------------------------------------- | --------------------------------------------------- |
| 正式版（`@najimu/ui`）                | <https://aozame-io.github.io/najimu/llms.txt>       |
| アルファ版（`@najimu/ui@alpha`）      | <https://aozame-io.github.io/najimu/alpha/llms.txt> |
| main ブランチ（npm にまだ無いものも） | <https://aozame-io.github.io/najimu/main/llms.txt>  |

アプリに入っている版のものを渡してください。違う版を読ませると、アプリに無い props を書いてしまいます。

英語のガイドは、パッケージの中にも入っています。`node_modules/@najimu/ui/docs/llms.txt` と、その隣のページです。いつもインストールした版の内容なので、
AI はネットワークが無くても読んだり検索したりできます。部品ごとの短いページは、サイトだけにあります。

## カタログに質問させる {#let-it-ask-the-catalog}

[カタログ](https://aozame-io.github.io/najimu/catalog/)には、すべての部品のすべての状態があります。`soroe mcp` を使うと、AI が MCP（Model Context Protocol）で
カタログの中を探せます。部品を見つけ、props を読み、見本のコードを見られます。Claude Code では次のように足します。

```sh
claude mcp add najimu -- bunx --package @soroe/soroe soroe mcp https://aozame-io.github.io/najimu/alpha/catalog/
```

ほかのアシスタントでは、サーバーの一覧に次のように書きます。

```json
{
  "mcpServers": {
    "najimu": {
      "command": "bunx",
      "args": [
        "--package",
        "@soroe/soroe",
        "soroe",
        "mcp",
        "https://aozame-io.github.io/najimu/alpha/catalog/"
      ]
    }
  }
}
```

Bun が入っていないパソコンでは、`bunx` を `npx` に替えても動きます。その場合は最初に約 160 MB の Bun をダウンロードするので、始まるまで時間がかかります。
版ごとのアドレスは上と同じ分け方で、`catalog/`、`alpha/catalog/`、`main/catalog/` です。

## できたものを確かめる {#check-what-it-made}

- 型の検査を実行する。無い props はここでエラーになります
- Tab キーだけで画面を操作し、ダークテーマとスマホの幅でも見る
- 部品だけではできないことを、[アプリがすること](./accessibility.md#what-you-do)で確かめる

## 1 つのファイルのページ {#pages-in-a-single-file}

Claude のアーティファクトでも、ビルドせずに Najimu を使えます。[Claude のアーティファクトとビルドしないページ](./artifacts.md)を見てください。

<!-- translated from: 0b501c851bf1 -->
