## maps-states-and-provinces

1 つの国の州や省、地域の地図です。`WorldMap` の `map` に、その国の輪郭を渡して描きます。

- 国ごとに import が分かれていて、アプリは使う国だけを読み込む
- 州や省は ISO 3166-2 のコード（`US-CA`）で指す。イギリスだけは国家統計局のコードを使う
- 面積の比は変わらない。遠くにある地域は別の枠に描く
- 輪郭は Natural Earth（パブリックドメイン）のもので、点の数を減らしてある

## maps-states-and-provinces--united-states

アメリカの 50 州とワシントン D.C. の地図です。`map` に `@najimu/maps/united-states` の `unitedStates` を渡します。アラスカとハワイは別の枠に描き、アラスカだけは縮尺を小さくしてあります。

## maps-states-and-provinces--china

中国本土の省、自治区、直轄市と、香港、マカオの地図です。`map` に `@najimu/maps/china` の `china` を渡します。同じ import にある `chinaWithTaiwan` には台湾も入っています。

## maps-states-and-provinces--united-kingdom

スコットランド、ウェールズ、北アイルランドと、イングランドの 9 つの地域の地図です。`map` に `@najimu/maps/united-kingdom` の `unitedKingdom` を渡します。地域は、イギリス国家統計局のコードで指します。

## maps-states-and-provinces--france

フランスの 18 の地域圏の地図です。`map` に `@najimu/maps/france` の `france` を渡します。海外の 5 つは別の枠に描き、縮尺は枠ごとに違います。

## maps-states-and-provinces--germany

ドイツの 16 州の地図です。`map` に `@najimu/maps/germany` の `germany` を渡します。ドイツ語のページでは、州の名前がドイツ語で出ます。
