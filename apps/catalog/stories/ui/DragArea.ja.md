## components-dragarea

自分で作った要素をドラッグで動かせるようにします。並べる要素に `dragList`、項目に `dragItem`、項目を受け取る場所に `dropPlace` で印を付けます。何が起きたかは `onMove` と `onDrop` で受け取り、`moveItems`、`moveBetween`、`moveInTree` で新しいデータを作れます。

どの項目も、指、`DragHandle` の上での矢印キー、持ち手を押すと開くメニューでも動かせます。動いた先は読み上げソフトが読み上げます。

## components-dragarea--default

使う人が順番を決める一覧です。

## components-dragarea--board-of-columns

カードは列から列へ動きます。列そのものも並べ替えられます。`group` が 2 つを分けています。

## components-dragarea--tree-of-pages

項目の中に一覧があります。ページは、ほかのページの間にも、ページの上にも動かせます。

## components-dragarea--selected-together

押していくつか選び、そのうちの 1 つをドラッグすると、全部が一緒に動きます。星の付いたものはゴミ箱に入りません。

## components-dragarea--rows-and-columns

表では、行や列が入る場所に線が出ます。

## components-dragarea--placed-freely

置き場所のどこで離したかを `onDrop` が伝えます。矢印キーでも図形を動かせます。
