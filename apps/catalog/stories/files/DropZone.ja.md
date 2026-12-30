## components-dropzone

ファイルを落とす場所です。

- 中にブラウザーの「選ぶ」ボタンがあるので、つかんで動かせない人も使える
- 落とされたものは `accept` で確かめる。合わないものは `onRefuse` に来るので、`Notice` で伝える
- サーバーでも必ず確かめる。種類はファイルの名前から決まるだけ
- ファイルを送っている間は `UploadList` で見せる。`busy` を渡すと、それ以上は足せなくなる
- 場所が無いなら `FileField`。そこにも落とせる

## components-dropzone--busy

`busy` の間はファイルを足せません。フォーカスはブラウザーのボタンに残ります。

## components-dropzone--with-limits

大きすぎるファイルと、入りきらないファイルは、理由を付けて `onRefuse` に渡ります。
