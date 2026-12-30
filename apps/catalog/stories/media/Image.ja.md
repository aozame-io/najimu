## components-image

画像です。

- `alt` は必ず書く。画像に何が写っているかを短い言葉で書く。`''` にするのは、横の文章に画像が何も足さないときだけ
- `ratio` か、ファイルの `width` と `height` を渡す。画像が届いたときにページが動かない
- 読み込み中は箱が灰色になり、読み込めなかったときは `alt` がそこに出る
- `zoom` を付けると、押したときに大きく表示される。Escape、閉じるボタン、画像の外を押すと閉じる

## components-image--own-shape

ファイルの `width` と `height` を渡すと、画像は元の形のまま出て、どこも切れない。

## components-image--fit

`cover` は箱いっぱいに広げて端を切る。`contain` は画像の全体を見せる。

## components-image--caption

`caption` は画像の下の 1 行。`alt` の代わりにはならない。

## components-image--zoom

押すと、窓に入る大きさまで画像が大きく表示される。

## components-image--failed

画像を読み込めなかったときは、その場所に `alt` が出る。`onRetry` を渡すと、もう一度試すボタンも出る。

## components-image--decoded

`decode` は、HEIC や TIFF のようにブラウザーが表示できない形式のための、アプリの側の変換の関数。ブラウザーが表示に失敗したときだけ呼ばれ、ブラウザーが表示できるファイルを返す。

## components-image--heic

iPhone の写真は HEIC で、開けるブラウザーは Safari だけ。アプリの `UiProvider` に `@najimu/heic` の `decodeHeic` を渡すと、どの部品でも表示できる。

## components-image--own-fallback

`fallback` を渡すと、代わりに別のものを置ける。もう一度試すボタンなどに使う。
