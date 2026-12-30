## markdown-richtexteditor

仕上がりの見た目のまま文章を書く欄です。太字は太字で、リストはリストで表示されます。アプリが受け取るのは `MarkdownEditor` と同じ Markdown なので、書いた文章は `Markdown` で表示できます。

- 日本語や中国語などの入力方式で書ける。変換の途中で押したキーは、書式のショートカットとして扱わない
- 行の先頭に `#`、`-`、`1.`、`>`、`[ ]` のどれかと空白を書くと、Markdown と同じようにその種類の行になる
- ボタンはカーソルのある場所の書式を示す。太字、斜体、コード、リンクにはショートカットがある
- ボタンの列には Tab キーで 1 回だけ止まる。欄の中で Tab キーを押すと欄から出る
- ほかの部品とは別のパス `@najimu/markdown/react/rich` から import する。編集の仕組みを読み込むのは、この欄を使うページだけ

## markdown-richtexteditor--kept-as-written

表のように、このエディターが自分では書かない Markdown は、書かれたままの文字で破線の枠の中に残ります。枠の中は文字として直せます。何も失われません。

## markdown-richtexteditor--in-a-form

`FormField` の中に置いた見本。`FormField` がラベル、ヒント、エラーの文を付けます。`name` を付けると、Markdown がフォームと一緒に送られます。
