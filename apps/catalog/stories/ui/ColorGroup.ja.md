## components-colorgroup

好きなパーツを中に置いて作る色選びです。中のパーツはどれも同じ 1 つの色を表し、どれかを動かすとほかも一緒に動きます。色相環の中に四角、円盤とつまみ、色見本と入力欄のように、どう組み合わせても使えます。

- `ColorPicker` は 3 本のつまみでできた出来合いの形。見た目や選び方を変えたいときにパーツを使う
- どの形も矢印キーで動かせて、読み上げソフトには値が読まれる
- 正確な色が要るなら `ColorInput` も入れる。形だけでは細かく合わせにくい
- 色見本には名前を付ける。色の見分けがつきにくい人には、色だけでは伝わらない

## components-colorgroup--channels-and-formats

赤・緑・青のつまみと、書き方を選べる入力欄。

## components-colorgroup--compact

押すとピッカーが開く小さいボタン。`ColorPopover` がグループの代わりになる。

## components-colorgroup--disc-and-brightness

色相と彩度を 1 枚の円盤で選び、明るさは横のつまみで選ぶ。

## components-colorgroup--full

全部を入れた形。面、つまみ、スポイト（使えるブラウザーだけ）、色見本。

## components-colorgroup--plane-and-hue

彩度と明るさを選ぶ四角と、その下に色相のつまみ。

## components-colorgroup--swatches-only

決まった数色から選ぶだけの形。このパーツはグループなしでも使える。

## components-colorgroup--wheel-with-plane

輪になった色相と、その中の四角。

## components-colorgroup--wheel-with-triangle

輪になった色相と、その中の三角。三角は上が色相の色、下が白と黒。

## components-colorgroup--with-opacity

後ろが透ける色。グループに `alpha` を付け、そのためのつまみを置く。
