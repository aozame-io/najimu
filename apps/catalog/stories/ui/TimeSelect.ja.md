## components-timeselect

時刻、または年と月を、ブラウザーの一覧から選びます。

- `TimeSelect` は `min` から `max` までの時刻を `step` 分おきに並べる。営業時間や予約の枠に使う。分単位で自由に決める時刻には `TimeField`
- `MonthSelect` は月の一覧と年の一覧。カードの有効期限の月などに使う。日まで選ぶなら `DatePicker`
- 値はどの言語でも `09:30` と `2026-03`。一覧の言葉は `locale` に合わせて変わる

## components-timeselect--month

`MonthSelect`。月と年の両方を選ぶまで、値は undefined になる。

## components-timeselect--none-chosen

`placeholder` を渡すと、最初は何も選ばれていない。
