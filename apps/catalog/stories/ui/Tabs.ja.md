## components-tabs

同じ場所で表示を切り替えます。いつも 1 つだけ選ばれています。

- 選んだタブの中身は `TabPanel` に入れ、`Tabs` の `id` を `tabs` に渡して結ぶ
- Tab キーで行くのは選んだタブだけ。左右の矢印・Home・End で、ほかのタブを選ぶ
- 幅が足りなければ横にスクロールする
- `vertical` を付けると、中身の横に縦に並ぶ

## components-tabs--vertical

中身の横に縦に並べる。上下の矢印キーで動く。

## components-tabs--disabled

今は選べないタブが 1 つある。矢印キーはそのタブを飛ばす。

## components-tabs--own

`Tabs` の引数で足りないときは、`TabList` と `Tab` で組む。
