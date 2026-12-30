## components-deviceframe

スマートフォン、タブレット、ノートパソコン、モニターの絵で、写真やアプリの一部を囲みます。アプリの紹介ページや、スマートフォンでの見え方の確認に使います。

- `device` には一覧にある 83 機種の id か、画面の大きさを渡す
- 中身は本物と同じ大きさの画面に並べてから、端末と一緒に縮む
- `angle` で斜めから見せる。`onAngle` を渡すと、使う人がドラッグか矢印キーで向きを変えられる

## components-deviceframe--default

スマートフォンに入れた、アプリの一部です。

## components-deviceframe--kinds

同じアプリを 4 種類の画面に入れています。

## components-deviceframe--landscape

横にすると、画面の上にあったものは左に来ます。

## components-deviceframe--angled

斜めから見たところです。

## components-deviceframe--turnable

ドラッグか矢印キーで向きを変えます。ダブルクリックか Home で正面に戻ります。

## components-deviceframe--pick-device

`devices` は機種の一覧です。自分のメニューを作るときに使います。
