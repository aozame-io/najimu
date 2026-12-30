## components-eventtimeline

多くの出来事を、1 時間、1 日、1 週間のどれかを 1 行にして並べます。

- 行の中の出来事は、横に並ぶ点になる。行を押すと開いて、言葉で出る
- 色と形と大きさは目で見るためのもの。同じことを `kinds` の名前と `title` の言葉でも伝える
- 障害のようにしばらく続いたことは、行の横の帯になる
- 何も起きなかった時間や日や週は、1 行にまとまる
- 数が少なく、文をいつも見せておきたいときは `Timeline`

## components-eventtimeline--days

1 行が 1 日です。出来事がとても多い日は、大きいものから 60 個の点を描き、残りの数を書きます。

## components-eventtimeline--half-a-year

半年分の日々です。見えていない行は、そこまで送るまで配置を計算しません。

## components-eventtimeline--many-periods

重ならない期間は、1 日に何本あっても同じ列に入ります。同じ時間に重なるものだけが横に並びます。

## components-eventtimeline--newest-first

`newestFirst` を渡すと最後の行がいちばん上に来るので、今日からさかのぼって読めます。`open` で、その行を最初から開いておけます。`note` は行の右端に短い言葉を出します。

## components-eventtimeline--weeks

1 行が 1 週間です。何か月にもわたる出来事に使います。

## components-eventtimeline--still-going-on

`from` と `to` を渡すと、両端の静かな時間も出ます。終わりの無い期間は、まだ続いています。
