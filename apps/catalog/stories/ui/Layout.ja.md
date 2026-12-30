## components-layout

並べ方と、まとまりです。

- `Stack`: 縦か横に等しく空ける。部品の側には外の余白を付けない
- `Card`: 1 つのまとまりを囲む。`Card` の中に `Card` を入れない。`title`・`actions`・`footer` で、よくある部分を決まった場所に置ける
- `AspectRatio`: 写真や動画の形を保つ。読み込んだときにページが動かない
- `Heading`: 見出し。大きさではなく、ページの中の深さで `level` を選ぶ

## components-layout--card-parts

題名と、その行の終わりに置く操作と、線の下の補足です。

## components-layout--ratio

箱はどの幅でも 16 対 9 です。中のものは箱いっぱいに広がり、はみ出た分は切れます。
