## charts-barchart

量を横に並べて比べます。`data` の 1 行ごとに、棒のまとまりを 1 つ描きます。

- ポインターを棒のまとまりに載せると数字が出る。スクリプトは使わない。同じ数字は「データの表」にもあり、読み上げソフトはこの表を読む
- 系列は 8 色のチャートの色を順に使う。名前は凡例に出るので、色だけに意味を持たせない
- `@najimu/ui` とは別のパッケージ `@najimu/charts` に入っている

## charts-barchart--grouped

2 つの系列はまとまりの中で横に並びます。どちらがどれかは凡例に出ます。

## charts-barchart--stacked

`stacked` を付けると、系列は 1 本の棒の部分になります。棒の高さは合計です。

## charts-barchart--line-over

`shape: 'line'` を付けた系列は、棒の上に線で描きます。軸は棒と同じで、積み上げには入りません。ここでは 7 日の平均です。

## charts-barchart--below-zero

0 より小さい数は 0 の線から下に伸びます。`format` で金額として書いています。

## charts-barchart--many-rows

行が多いと棒は細くなり、名前は一部だけを書きます。幅が狭い所では、さらに減ります。数の無い行には棒がありません。

## charts-barchart--long-names

長い名前は、自分の場所の外まで広げて書きます。最後の名前は、グラフの右端までに収めます。

## charts-barchart--loading

数を取ってきている間は、チャートが入る場所に `loading` の言葉が同じ高さで出ます。すでに出ている行は残り、言葉はその下に出ます。

## charts-barchart--failure

`error` で何が届かなかったかを伝えます。`onRetry` を渡すと、やり直すボタンが出ます。

## charts-barchart--goal

`marks` は、目標など大事な数の位置に線を引きます。軸はその線まで伸び、読み上げソフトにも伝わります。

## charts-barchart--notes

`note` を渡すと、それぞれの数の後ろに短い言葉が付きます。ポインターを重ねたときと表に出ます。ここでは、割合が何件のうちかです。

## charts-barchart--colors

`rowColor` で棒ごとに色を変え、`rowColors` で色の意味を書きます。意味は凡例と、数の横と、表に出ます。

## charts-barchart--pressed

`onOpen` を渡すと、それぞれの場所を押せます。Tab キーで止まるのは 1 か所だけで、そこから矢印キーで移ります。

## charts-barchart--shares

`stacked="share"` にすると、どの棒も同じ高さになり、全体に占める割合で分かれます。
