## components-jsonviewer

JSON を開閉できるツリーで見せます。

- ファイルに書いてあるとおりに見せる。長い数の全部の桁、キーの順番、2 回出てくるキーも残る
- 検索はキーと値の両方を探す。Enter で次の結果、Shift+Enter で前の結果に移る
- 選んだ値の全文と、そこまでのパス（`$.items[0].price`）が下に出る。どちらもコピーできる
- JSON として読めないときは、誤りのある行と文字の位置を出す
- 値が 100 個を超えるリストはまとめて見せるので、大きいファイルでも使える

## components-jsonviewer--many-values

1 つのリストに 2 万個の値があります。

## components-jsonviewer--lines

1 行に 1 つずつ値を書いたファイル（JSON Lines）です。ログによくある形です。

## components-jsonviewer--mistake

JSON ではないファイルです。誤りの場所を出します。

## components-jsonviewer--with-comments

`comments` を渡すと、値にコメントを付けられます。値を選び、ツリーの下の「コメント」を押します。新しいファイルに替えると、キーも隣の値も同じ所を探し直します。
