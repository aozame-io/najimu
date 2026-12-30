## components-miniwindow

スクロールして先を読んでも、ほかのページを開いても、再生を隅で続ける部品です。

- `MiniWindowHost` でページ全体を 1 回だけ囲み、`useMiniWindow().show()` で再生するものを渡し、`MiniWindowSlot` でページの中の置き場所を示す
- 置き場所の半分が画面に見えている間、中身はそこにある。見えなくなると隅へ移り、元の場所に戻す、別の隅へ動かす、大きくする、閉じるのボタンが出る
- 中身は 1 回だけ描かれ、文書の中で動かされないので、動画は最初からにならない

## components-miniwindow--corner

`corner` は最初に置く隅。
