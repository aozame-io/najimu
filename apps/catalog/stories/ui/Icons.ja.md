## icons

`@najimu/icons` のアイコン全部です。英語の言葉で探して、押すと import の 1 行をコピーします。

- 1 つが 1 つの部品なので、アプリに入るのは import したものだけ
- 大きさも色も周りの文字に合う。変えたいときだけ `size` と CSS の `color`
- 読み上げない。アイコンだけで意味を伝えるときは `label` を付ける

## icons--in-components

部品には要素のまま渡します。ほかのアイコン集のものでも、大きさと色は部品が決めるのでそろいます。

## icons--props

大きさ・色・線の太さ・塗る濃さ（`tone`）・読み上げの名前は 1 つずつ props で変えられます。書かなければ、周りの文字に合います。

## icons--styles

同じアイコンの 4 つのスタイルです。どれも、囲む要素の CSS で変えます。ソリッドは `--najimu-icon-solid: 1`、2 トーンは `--najimu-icon-tone: 0.2`、シャープは `--najimu-icon-cap: square` と `--najimu-icon-join: miter` です。テーマでは `iconStyle` と `iconCorners` で選びます。1 つだけソリッドにするには `<HeartIcon solid />` と書きます。

## icons--in-a-theme

まとめて変えるときは CSS で。色は `color`、線は `--najimu-icon-stroke` を、囲む要素に付けます。
