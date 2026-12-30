## components-list

同じ種類の項目を縦に並べます。`onLoadMore` を渡すと、少しずつ読み込みます。

- 終わりで自動で読み込むか、ボタン（`more="button"`）で読み込む。フッターが続くならボタンにする
- `loading` と `error` では、すでにある項目が残り、表示は終わりに出る
- 続きがなくなったら `onLoadMore` を渡さない。`noMore` でそれを伝える
- `actions` で、行の右端にボタンやメニューを置ける
- `Card` のすぐ中では、行が見出しと同じ位置から始まり、最後の行の下に線は出ない
- スクリーンリーダーは、読み込み中であることと、届いた数を読み上げる

## components-list--actions

文が長いと折り返し、ボタンは行の右端に残ります。

## components-list--in-card

行は `Card` の見出しにそろい、カードの枠がリストの終わりになります。

## components-list--infinite-scroll

終わりが見えると、次の分が届きます。

## components-list--load-more-button

ボタンを押すと次の分が届きます。下のフッターにも届きます。
