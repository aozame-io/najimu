## components-imagecrop

枠の後ろに画像を置き、残す部分を選ぶ。

- `useImageCrop` はファイルをブラウザーの中で読み、大きな写真は先に小さくする。`ImageCrop` がそれを表示し、`controls.toBlob()` が枠の中の部分を新しいファイルにして返す
- 指 1 本かマウスで画像を動かし、指 2 本かホイールで大きくし、指 2 本で回す。同じことはボタンとスライダーでも全部できるので、キーボードの人も、ドラッグをしない人も使える
- 新しいファイルに入るのはピクセルだけ。写真が持っている撮った場所と時刻は入らない
- 人やチームの画像を登録するなら、`AvatarUpload` に最初から最後までの手順が入っている

## components-imagecrop--round

`round` を付けると、`Avatar` に出る丸い範囲が見える。書き出すファイルは四角のまま。

## components-imagecrop--ratios

`ratios` を渡すと、使う人が枠の形を選べる。

## components-imagecrop--save

`controls.toBlob()` は枠の中の部分を返す。幅は頼んだとおりで、形式は並べたうちブラウザーが書き出せる最初のものになる。

## components-imagecrop--file

自分のファイルで試せる。ファイルはブラウザーの外に出ない。

## components-imagecrop--failed

画像ではないファイルや、ブラウザーが開けない形式のときは、枠の中にそう出る。アドレスから読む画像はもう一度試せる。
