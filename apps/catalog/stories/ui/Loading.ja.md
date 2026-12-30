## components-loading

ページの一部で、中身がまだ届いていないときと、届かなかったときに出す部品です。

- `Loading` は中身が入る場所に置く。すぐ届いたときにちらつかないよう、0.3 秒たってから見える。読み上げソフトにはすぐ伝わる
- `LoadError` は何を読み込めなかったかを伝え、やり直すボタンを出す。ページのほかの所はそのまま使える。ページ全体なら `ErrorPage` を使う
- 取ってきた中身を見せる部品は、同じ 3 つの prop を受け取る。`loading`・`error`・`onRetry`。すでに出ているものは残り、エラーは読み込み中より先に出る
- 保存のような、使う人がした操作の途中には、`Button` の `busy` を使う

## components-loading--in-a-field

`ComboBox` ではリストの中に行が出ます。フォーカスは欄に残るので、矢印で選んでいるものが無い間は Enter でやり直せます。

## components-loading--in-components

どの部品でも prop は同じです。まだ何も無いときは、中身の代わりに行が出ます。すでに出ているものがあれば、それはそのまま残り、行はその後ろに出ます。`empty` が出るのは、読み込み中でもエラーでもないときだけです。

## components-loading--shapes

中身の形が分かっているときは、`Skeleton` で場所を取っておくと、届いたときに周りが動きません。`Skeleton` は何も読み上げないので、言葉は横に置いた `status` 付きの `VisuallyHidden` に、部品全体で 1 回だけ入れます。

## components-loading--with-error

`block` を付けると、まだほかに何も無いカードやパネルの真ん中に出ます。
