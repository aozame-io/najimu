## components-colorscale

1 つの色から作る色です。テーマを組むときに使います。`ColorScale` は濃淡の段を、`ColorHarmony` は合う色を出し、`ColorContrast` はその色の文字が読めるかを示します。どれも `value` を渡せば単体で使え、`ColorGroup` の中ではグループの色に従います。

- どの色にもコードを添え、コントラストは言葉と印でも示す。色だけでは伝えない
- 段の明るさは見た目で等間隔。別の色でも、同じ番号の段はほぼ同じ明るさになる
- 画面なしで値だけが要るなら、`colorScale`・`colorHarmony`・`contrastOf` が同じ結果を返す
- 色をテーマに入れる前に、その上の文字を `ColorContrast` で確かめる

## components-colorscale--contrast

その色の文字が白の上で読めるか。逆に、その色の上の白い文字が読めるか。

## components-colorscale--five-steps

段を少なくした形。

## components-colorscale--harmony

合う色。どう選ぶかを一覧で変えられる。

## components-colorscale--steps

いちばん明るい色からいちばん暗い色までの 11 段。元の色もその 1 段で、印が付く。

## components-colorscale--with-picker

ピッカーと同じグループに置いた形。選んだ色に合わせて、段・合う色・コントラストが変わる。
