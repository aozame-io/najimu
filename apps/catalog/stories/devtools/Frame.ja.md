## components-frame

自分のページの中に別のページを見せる `<iframe>` です。安全な設定で始まり、中身に合う大きさになり、ページが遅いときや届かないときはそう伝えます。

- `title` は中身を読み上げソフトに伝える。必ず書く
- `src` はアドレス、`html` は独立したページとして見せる HTML。HTML のスクリプトは動かず、外側のページに手が届かない
- 中のページは sandbox に入る。`sandbox` に、できることを並べる
- `fit` はフレームを中のページと同じ高さにする。`ratio` は形を保ち、`pageWidth` は広いページを小さく見せる
- ページは画面に近づいたときに読み込まれる。`poster` があると、押されるまで読み込まない
- `useFrameLink` と `connectParent` で、2 つのページが互いの関数を呼べる

## components-frame--default

HTML を独立したページとして、その高さのまま見せる。

## components-frame--failed

時間内（`timeout`）に届かないページはそう伝えて、もう一度試せるようにする。ここではフレームが中のページのつながるのを待っている（`awaitLink`）が、この HTML はつながらない。

## components-frame--fit-height

`fit` を付けると、フレームは中のページの高さに付いていく。別のオリジンのページは `@najimu/devtools/frame` の `connectParent` を呼んで自分の高さを伝える。`minHeight` と `maxHeight` で範囲を決められる。

## components-frame--inside

上のフレームの中のページ。サイドバーには出ない。

## components-frame--link

2 つのページが互いの関数を呼び、答えを受け取る。外側のページの側が `useFrameLink`、中のページの側が `connectParent`。どちらの側も誰の話を聞くかと、相手に呼ばせる関数を書く。

## components-frame--poster

`poster` を付けると、利用者が頼むまで何も読み込まない。

## components-frame--ratio

`ratio` を付けると、フレームはどの幅でも形を保つ。動画や地図と同じ。

## components-frame--scripts

`scripts` は中のページで関数を動かす。関数はアプリで書き、引数と一緒に `frameScript` に渡して作る。ここでは HTML が空のリストで、スクリプトがそれを埋める。`html` のスクリプトは `sandbox` が許したときだけ動く。

## components-frame--smaller

`pageWidth` を付けると、中のページはその幅でレイアウトされ、フレームのほうが狭い所では小さく見える。

## components-frame--themed

`css` は中のページに CSS を入れる。`theme` は、フレームのある場所の色と大きさを `--najimu-*` のプロパティとして中のページに渡す。この HTML は自分の色を持たず、ライトとダークに付いていく。
