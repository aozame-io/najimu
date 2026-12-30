## components-comments

どんな種類のファイルのビューアーにも使える、ファイルへのコメントです。ファイルの中に印を付け、横の一覧に返信も並べます。

- `PdfViewer` にはすでに入っていて、`comments` を渡すだけで使える。こちらは、自分で作ったビューアーに入れるためのもの
- 選んでいるコメントと書きかけの場所は `useComments` が持つ。`CommentArea` でファイルを囲むと一覧が出る。`CommentToggle` は一覧を開くボタン、`CommentPin` は場所の印、`CommentOffer` は選んだ文字の横に出すボタン
- コメントを保存するのはアプリ。`comments` の関数は Promise を返してよい。その間ボタンは待ち、失敗しても書いた文章は入力欄に残る
- `onAdd` や `onReply` などを渡さなければ、読むだけになる

## components-comments--on-a-picture

画像の上のピンです。押すと、一覧でそのコメントが開きます。

## components-comments--new-comment

プラスのボタンを押すと、先に場所を聞かれます。画像の上を押すか、キーボードなら案内の横のボタンで決めます。

## components-comments--only-to-read

`threads` だけを渡すと、コメントは読めますが、何も書き込めません。

## components-comments--beside-selected-text

ファイルの中で文字を選んだときに、その横に出すボタンです。
