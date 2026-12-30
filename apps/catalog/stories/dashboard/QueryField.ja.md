## components-queryfield

ログ、トレース、数を絞り込むための 1 行の欄です。`service:web -level:debug duration:>500` のように書きます。

- 入力すると、まずキー、次にそのキーの値が候補に出る
- Enter で `onSubmit` が呼ばれる。書かれた内容をどう扱うかはアプリが決める。`parseQuery` で項目に分けられる

## components-queryfield--invalid

サーバーが読めないクエリです。
