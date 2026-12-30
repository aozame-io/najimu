## components-copybutton

文字か画像をクリップボードに入れます。

- コピーしたことを言葉で出し、読み上げソフトにも伝える
- コピーできなかったときは、理由と次にすることが出る
- ブラウザーがコピーを許すのは `https` と `localhost` のページだけ

## components-copybutton--not-copied

画像を作れなかったとき。理由がアラートで出る。ほかの文にするには `errors` に渡す。

## components-copybutton--picture

`image` には、ファイル、アドレス、ファイルを作る関数のどれかを渡す。どのブラウザーでも受け取れる PNG にしてコピーする。
