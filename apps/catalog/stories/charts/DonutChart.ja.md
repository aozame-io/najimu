## charts-donutchart

全体の中の割合を輪で見せます。横に、それぞれの数と割合が並びます。

- 合計に意味がある、6 つくらいまでの部分に使う。小さいものは「その他」にまとめる
- たくさんを比べるなら `BarList` にする。角度より長さのほうが比べやすい
- 輪の横のリストに全部の数があるので、ポインターを載せなくても読める。読み上げソフトもこのリストを読む

## charts-donutchart--reached

`total` で真ん中に別のものを出し、`color` で色を選びます。ここでは目標までの割合です。

## charts-donutchart--loading

数を取ってきている間は、輪が入る場所に `loading` の言葉が同じ高さで出ます。

## charts-donutchart--pressed

`onOpen` を渡すと、部分とその名前を押せます。
