## markdown-markdowneditor

Markdown を書く欄です。プレビューは `Markdown` が描きます。

- ふつうの文字の欄なので、日本語や中国語などの入力方式がほかの欄と同じに動く。元に戻す操作、スペルチェック、音声入力も同じ
- ボタンは選んだ所の前後か行の先頭に Markdown の記号を書き、もう一度押すと記号を消す。太字、斜体、コード、リンクにはショートカットがある
- リストの中で Enter を押すと次の項目が始まり、空の項目で Enter を押すとリストが終わる
- ボタンの列には Tab キーで 1 回だけ止まる。ボタンの間は矢印キー、Home、End で動く

## markdown-markdowneditor--preview

プレビューは、あとで `Markdown` が表示するのと同じ見た目で文章を出します。`viewer` には、表示する場所と同じ props を渡します。プレビューを開いている間は欄が隠れ、入力した文章は残ります。

## markdown-markdowneditor--in-a-form

`FormField` の中に置いた見本。`FormField` がラベル、ヒント、エラーの文を付けます。`name` を付けると、文章がフォームと一緒に送られます。
