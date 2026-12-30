## components-selectionbar

いくつ選んだかと、選んだものに何ができるかを示すバーです。

- `FileBrowser` や `DataTable` の上に置き、0 件のときも消さない。高さが変わらないので、下のものが動かない。その間は `idle` が出る
- 選んだ数が変わると、スクリーンリーダーが読み上げる
- よく使う 2 つか 3 つは `emphasis="quiet"` のボタンにして、残りは `Menu` に入れる

## components-selectionbar--nothing-chosen

何も選んでいない間は `idle` が出ます。
