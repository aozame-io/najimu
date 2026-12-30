## charts-timeserieschart

監視する数を時間に沿って見せます。描く領域は 1 つの期間で、行はその中のどの時刻にあってもかまいません。

- ポインターを載せるとその時刻の数が出る。矢印キーでも同じ。Escape で消える
- 凡例の名前を押すと系列が隠れ、値の軸も合わせて変わる
- 線の空きは、何も測らなかった時間

## charts-timeserieschart--incident

アラートが鳴る値の線、その前のリリース、元に戻るまでの時間を重ねています。

## charts-timeserieschart--stacked

1 つの合計の内訳を積み上げます。すべてのリクエストを、終わり方で分けたものです。

## charts-timeserieschart--bars

行ごとに 1 本の棒を描きます。1 分ごとに数えたものに向いています。

## charts-timeserieschart--logarithmic

`log` を付けると、小さい数も大きい数も見えます。

## charts-timeserieschart--many

12 台のホストの 1 日分で、10 秒ごとに 1 行、全部で約 10 万個の数です。山は 1 つも省かれません。

## charts-timeserieschart--together

同じ `group` の 2 つのチャートです。ポインターのある時刻が両方に出ます。片方をドラッグすると期間を選べて、アプリがそれを両方に `from` と `to` で渡します。キーボードでは Shift と矢印で選び、Enter で拡大します。
