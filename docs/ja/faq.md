# よくある質問

## どのフレームワークで使えますか？ {#which-frameworks-can-i-use}

React 19、Preact 11、Hono 5 と、それより新しい版で使えます（[インストール](./install.md)）。どれも使わないページには、
[フレームワークなしの小さな部品](./without-a-framework.md)があります。Vue、Svelte、Angular には対応していません。

## Bun は必要ですか？ {#do-i-need-bun}

必要ありません。Najimu は Bun で作っていますが、npm、pnpm、Yarn でもインストールできます。バンドラーは、パッケージが読み込む CSS を扱えるものを使ってください。
扱えないときは、[バンドラーを通らないページ](./install.md#pages-without-a-bundler)を見てください。

## 部品がブラウザーの素のボタンに見えるのはなぜですか？ {#why-does-a-component-look-like-a-plain-button-of-the-browser}

スタイルが入っていません。Hono では、ページを `UiProvider` で包んでください。ほかのフレームワークでは、パッケージの CSS をバンドラーが扱えるかを見てください
（[動いているか確かめる](./install.md#check-that-it-works)）。

## 1 つのパッケージだけテーマや言語が効かないのはなぜですか？ {#why-does-one-package-ignore-my-theme-or-language}

そのパッケージだけ、版が違っている可能性があります。版が混ざると、アプリに `@najimu/core` が 2 つ入り、`UiProvider` の設定は片方にしか届きません。
`@najimu` のパッケージを、全部同じ版にそろえてください。

## 見た目を変えられますか？ {#can-i-change-the-look}

変えられます。`UiProvider` に、色、角丸、余白、書体を渡します。ライトとダークの両方を決められます。アプリの CSS は、`!important` を付けなくても部品の CSS より
優先されます。[テーマ](./theming.md)と、見た目が 1 つずつ違う[サンプルアプリ](./samples.md)を見てください。

## Next.js やサーバーコンポーネントで使えますか？ {#can-i-use-it-in-nextjs-and-in-server-components}

使えます。`UiProvider` を置くファイルの作り方は、[Next.js とサーバーコンポーネント](./install.md#nextjs-and-server-components)にあります。

## どのブラウザーで動きますか？ {#which-browsers-does-it-support}

最新の Chrome、Edge、Firefox、Safari で動きます。どの版からか、古いブラウザーではどうするかは、[ブラウザー](./install.md#browsers)にあります。

## 本番のアプリで使えますか？ {#can-i-use-it-for-a-real-product-now}

1.0 までは、版の間で名前や props が変わることがあります。`package.json` には版をぴったり書き、次の版にする前に[版を上げる](./upgrading.md)を読んでください。
アルファ版は、次の版を試すためのものです。

## データをどこかに送りますか？ {#does-it-send-data-anywhere}

Najimu は、利用状況などを集めていません。ファイルのビューアーや[道まで見られる地図](./street-map.md#where-the-map-comes-from)のように、
渡されたアドレスからファイルや地図を読み込む部品はあります。

## ライセンスは何ですか？ {#what-may-i-do-with-it}

[MIT ライセンス](../../LICENSE)です。商用のアプリでも使えます。

## 不具合はどこに報告すればよいですか？ {#how-do-i-report-a-bug}

[GitHub の issue](https://github.com/aozame-io/najimu/issues) で報告してください。日本語でも英語でもかまいません。版、フレームワーク、ブラウザーを書いてください。

<!-- translated from: e7894268d230 -->
