## components-datatable--in-pages

`pageSize` を書くと、全部の行をページに分けます。並べ替えると 1 ページ目に戻ります。

## components-datatable--load-more-button

行を少しずつ読み込む表です。ここではボタンで読み込みます。こういう表の並べ替えと絞り込みは、サーバーでします。

## components-datatable

並べ替え、絞り込み、行の選択ができる表です。見るだけなら `Table`。

- 列に `value` を渡すと、表がその値で並べ替えて絞り込む。`filter` を付けると、列の見出しに絞り込みが出る
- `value` が無ければ、使う側かサーバーでする。`onSort` と `onFilter` で受け取り、`rows` は表示するとおりに渡す
- 最初の列が行の名前になる。数の列は `end` で右にそろえる
- ページを分けたとき、ほかのページで選んだものは選んだまま残る
- 列の `total` で最後に合計の行、`details` で開く行、`hideable` で隠せる列

## components-datatable--filtered

列の絞り込みは、見出しのボタンから開きます。表の下に、残った行の数が出ます。

## components-datatable--sorted-by-you

サーバーがするように、アプリが並べ替える例です。列に `value` はありません。

## components-datatable--show-first

`showFirst` を渡すと、行が多い表の残りを初めは出しません。並べ替え、絞り込み、合計は全部の行にかかります。

## components-datatable--many-rows

1 万行のうち、見えている所の近くの行だけをページに置きます。何行までなら全部を置くかは `wholeUpTo` で決めます。

## components-datatable--totals-and-details

合計の行、開く行、隠せる列。
