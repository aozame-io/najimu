## components-tracklist

アルバムやプレイリストの曲のリストです。

- 曲を押すか Enter キーを押すと再生する。ポインターを乗せると、番号が再生の印に変わる
- `current` はプレイヤーにある曲に印を付ける。`playing` を渡すと印の棒が動き、読み上げソフトには「再生中」と伝わる
- `disabled` の曲は表示されるが押せない。まだ公開されていない曲に使う
- `covers` は番号の代わりに小さなジャケットを出す。いろいろなアルバムの曲が並ぶプレイリストに向く
- `loading`、`error` と `onRetry`、`empty` は、ほかのリストと同じ状態を表す

## components-tracklist--covers

番号の代わりに小さなジャケットを出します。

## components-tracklist--empty

まだ曲が入っていないプレイリストです。

## components-tracklist--failed

曲を取得できなかったときです。

## components-tracklist--loading

曲を取得している間です。線は少し待ってから出るので、すぐに返事が来たときは何も出ません。
