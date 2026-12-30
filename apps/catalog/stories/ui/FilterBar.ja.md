## components-filterbar

一覧や表、カードのページを絞り込みます。

- `fields` の 1 つずつにボタンが付いて、押すと開く。効いている条件は下に並び、1 つずつ外せる
- `filters` は `DataTable` と同じ形。`filterRows` でどんな一覧も絞り込める。サーバーに任せてもよい
- 狭い場所では、ボタンが 1 つにまとまり、全部の条件が入ったシートを開く
- 中には `SearchField` や `SearchBox` を入れる

## components-filterbar--narrow

狭い場所では、全部が 1 つのボタンに入ります。
