## components-avatarupload

人やチームの画像を登録する。

- ファイルを選ぶ、画像の上に落とす、貼り付ける、写真を撮る、のどれかで画像を渡す。そのあと枠の中で動かし、大きさを変え、回して保存する
- `onSave` は新しい画像を `Blob` で受け取る。頼んだ大きさと形式の小さな画像で、写真が持っている撮った場所と時刻は入っていない。アプリはそれを、画像を置いている場所へ送る。選んだ元のファイルはブラウザーの外に出ない
- `onSave` の Promise が終わるまで、ボタンは待っている印になる。reject されたときは失敗が伝えられ、もう一度押せる
- サーバーでも確かめる。サーバーに届くのは、クライアントが送ったものなら何でもありうる

## components-avatarupload--empty

画像がないときは名前の頭文字が出る。削除するボタンは出ない。

## components-avatarupload--square

`square` はチーム、プロジェクト、会社に使う。角は丸いまま。

## components-avatarupload--camera

`camera` を付けると、写真を撮るボタンが増える。カメラのある端末でだけ出る。

## components-avatarupload--save-fails

ここでは 1 回目の保存が失敗する。ダイアログは合わせた画像のまま開いていて、`Save` でもう一度試せる。

## components-avatarupload--refused

大きすぎるファイルや画像ではないファイルのときは、ボタンの横にそう出る。
