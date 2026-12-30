## components-stagelayout

大きな画面と、その横に置くものを並べる枠です。ライブ動画のページのように、動画とチャットを並べ、下に説明を置けます。

- `stage` には何でも置ける。`Video`、通話、スライド、`MiniWindowSlot` など
- `aside` は閉じたり開いたりでき、書きかけの文は残る。狭い所では `stage` の下に来る
- `wide` はシアター表示。ボタンはプレイヤーにあり、`Video` の `onTheaterChange` で切り替える

## components-stagelayout--theater

`stage` が幅いっぱいに広がる。両方を並べる幅が無いときは、チャットがその下に来る。

## components-stagelayout--closed

`defaultAsideOpen={false}` にすると、閉じた状態で始まる。ボタンで開く。

## components-stagelayout--small-window

`stage` に `MiniWindowSlot` を置くと、プレイヤーに小さいウィンドウのボタンが付く。スクロールして見えなくなったときも、小さいウィンドウへ移る。始まりは左の隅で、チャットを隠さない。
