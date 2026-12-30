## maps-worldmap

国ごとに分かっていることで色を塗る世界地図です。

- 国は ISO 3166-1 のコード（`JP`）で指す。国の名前はブラウザー（`Intl.DisplayNames`）がページの言語で出す
- 色だけに意味を持たせない。凡例が段の範囲を示し、国にポインターを載せると名前と数字が出て、読み上げソフトにも同じものが伝わる。行は「データの表」にもある
- Tab で地図に入り、矢印キーで国から国へ動く。文字を打つと、その文字で始まる次の国へ動く
- 輪郭は Natural Earth（パブリックドメイン）のもの。Natural Earth はその地域を実際に治めている側に合わせて国境を引いている。`map` で自分の地図に替えられる
- `@najimu/ui` とは別のパッケージ `@najimu/maps` に入っている

## maps-worldmap--categories

`category` を付けると、種類ごとに別の色になります。`patterns` を付けると色の上に線や点が重なり、色が無くても種類を見分けられます。

## maps-worldmap--one-by-one

`color` には、国ごとに決めた色が入っているキーを書きます。

## maps-worldmap--select

`onSelect` を付けると、国は選べる項目になります。クリックするか Enter を押すと選べます。選んだ国は輪郭が太くなり、読み上げソフトには選ばれていると伝わります。

## maps-worldmap--zoom

`zoom` を付けると、ボタン、Ctrl か ⌘ を押しながらのホイール、ドラッグ、2 本の指で地図を拡大したり動かしたりできます。
地図の全体が見えているあいだは 1 本の指でページがスクロールし、拡大したあとは 1 本の指で地図が動きます。

## maps-worldmap--part-of-the-world

`focus` に地域の名前を書くと、その地域が枠に収まります。

## maps-worldmap--some-countries

`focus` に国のコードを並べるとその国々が枠に収まり、`only` を付けるとほかの国は描かれません。

## maps-worldmap--one-country

1 つの国だけの地図。この大きさでは軽い地図は粗いので、細かい地図（`@najimu/maps/detailed`）を使っています。細かい地図は、アプリが使う所でだけ読み込みます。

## maps-worldmap--around-the-pacific

`center` で真ん中に来る経線を決めます。ここでは東経 150 度で、日本で作られる地図と同じです。
地図は地球の反対側で切り開かれ、いつもの端をまたぐ国（ロシア、フィジー）は切れずに描かれます。

## maps-worldmap--small-countries

小さくて見えない国には点が付きます（ここではマルタ、シンガポール、フィジー）。`markers="all"` にすると小さい国のすべてに付き、`none` にすると付きません。

## maps-worldmap--mercator

`projection` で地球を平らにする方法を変えます。ここではウェブの地図と同じメルカトル図法です。

## maps-worldmap--projections

`projection` で地球を平らにする方法を選びます。すべてをそのまま写せる平らな地図はありません。`equal-earth` と `mollweide` は面積、
`mercator` は角度が変わらず、`winkel-tripel` はどれも少しずつずれます。`orthographic` と `azimuthal-equidistant` は丸い地図で、`center` の場所が真ん中に来ます。

## maps-worldmap--globe

地球を外から見た形です。`center` に書いた場所が真ん中に来ます。`zoom` を付けると、マウスや指のドラッグで回り、クリックした場所が真ん中に来ます。
拡大は 2 本の指かボタンでできます。裏側にある国は表で読めます。

## maps-worldmap--from-one-place

`azimuthal-equidistant` では、どの場所も真ん中からの距離と方角が地球の上と同じになります。ここでは東京が真ん中です。地球の反対側は縁に沿って引き伸ばされます。

## maps-worldmap--northern-territories

地図の国境は、その地域を実際に治めている側に合わせて引いてあります。択捉島、国後島、色丹島、歯舞群島を日本の一部として描くアプリは、
`withNorthernTerritories` でその地図を作れます。元の地図は `light` でも `detailed` でもかまいません。
左が `detailed` のままの地図、右が `withNorthernTerritories` で作った地図です。

## maps-worldmap--prefectures

日本の 47 都道府県の地図です。`map` に `@najimu/maps/japan` の `japan` を渡します。都道府県は ISO 3166-2 のコード（`JP-13`）で指します。
`focus` を書かなくても、日本の全体が枠に収まります。

## maps-worldmap--region-of-japan

日本の地図では、`focus` に地方の名前も書けます。`hokkaido`、`tohoku`、`kanto`、`chubu`、`kinki`、`chugoku`、`shikoku`、`kyushu` の 8 つです。
