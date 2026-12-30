## components-videocall

映像のある通話です。参加者を場所に合わせてできるだけ大きく並べ、その下に操作のボタンを置きます。

- 接続（WebRTC や通話のサービス）はアプリが作り、参加者ごとの `stream` を渡す。部品は映像を見せて音を鳴らすだけで、どこにも送らない
- 2 人のときは、自分の映像が隅に小さく出る。共有された画面は自動で大きくなり、ほかの人もピンで大きくできる
- ボタンは、`onMuteChange`、`onCameraOffChange`、`onSharingChange`、`onHandRaisedChange`、`onEnd` を渡したものだけが出る
- マイクとカメラは `useCallMedia`、画面は `useScreenShare` で開く
- 渡された高さいっぱいに広がる

このページの参加者は絵で、見ている人のカメラとマイクは使いません。

## components-videocall--calling

まだ相手が出ていないとき。`stateLabel` で別の言葉にできる。

## components-videocall--many

`max` 枚を超えた人は次のページに並ぶ。声は全員分が聞こえる。

## components-videocall--meeting

人数が増えると、入る中でいちばん大きくなるように並べ替える。話している人は線で囲み、知っておきたいことは映像の上に出す。

## components-videocall--refused

カメラとマイクが許可されなかったとき。次に何をすればよいかを伝える。ボタンを押すと、もう一度試す。

## components-videocall--shared-screen

共有された画面も `people` の 1 つで、`screen` を付ける。自動で大きくなり、端が切れない。
