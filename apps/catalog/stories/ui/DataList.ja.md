## components-datalist

1 つのものについての、項目と値です。同じ種類のものをいくつもくらべるなら `Table`。

- `Avatar`: 隣に名前が書いてあるときは `isNamed`。同じ名前を 2 回読まずに済む。読み込めなかった写真は頭文字になる。チームやプロジェクトには `square`
- `AvatarGroup`: 何人かを狭い所に並べる。`max` を超えた分は数になる
- `CodeBlock`: 横に長いと、キーボードでスクロールできる。`label` に何のコードかを書く
- `Grid`: 同じ幅の列に並べる。列の数は入るだけ

## components-datalist--groups

3 つの大きさと、チーム用の `square` と、6 人のうち 4 人を見せるグループです。
