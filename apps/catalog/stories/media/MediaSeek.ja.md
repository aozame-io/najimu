## components-mediaseek

プレイヤーの線です。音や動画が今どこにあるかを示し、動かせます。`MediaVolume` は音量です。どちらも `useMedia` の値を受け取ります。`useMedia` は、アプリが置いた `<audio>` や `<video>` の状態を伝えます。

- つかんで引いている間は、線と横の時間だけが動く。`onTimeChange` は離したときに 1 回だけ呼ばれるので、途中で音が途切れない
- 矢印キーは `step` 秒（5 秒）ずつ動かす。Home と End は両端へ行く
- 読み上げソフトには時間を言葉で伝える。例: 「3 分 20 秒 のうち 1 分 5 秒」
- 長さが分かるまでは線を動かせず、時間は `-:--` と出る
- `buffered` はファイルをどこまで読み込んだかを線に描く

## components-mediaseek--not-known-yet

長さが分かる前です。場所は同じだけ取るので、ファイルを読んだときに周りが動きません。

## components-mediaseek--remaining

右の端に残りの時間を出します。音楽のプレイヤーでよく使う形です。

## components-mediaseek--volume

ミュートの間は線が 0 になります。音を戻すと、前の音量に戻ります。

## components-mediaseek--with-use-media

`useMedia` と使う例です。`<audio>` はアプリが置き、何が起きたかはフックが伝えます。曲はストーリーの中で作っています。
