## components-datepicker

日付と時刻の欄です。

- `DateField`: 打つだけ。誕生日のように、遠くて分かっている日に
- `DatePicker`: 曜日を見て選びたいとき。打つこともできる
- `DateRangePicker`: ここからここまで。何の期間かは `Fieldset` で書く
- `TimeField`: 時刻。値は `09:30` の形

どれも `locale` に合わせて、年月日の順・区切り・数字・12 時間か 24 時間か・暦が変わります。値はいつも `2026-12-22` と `21:05` です。

- 数字は全角でもその国の数字でも打てる。1 つ打ち終わると、次へ進む。上下の矢印で 1 つずつ動く
- 和暦（`ja-JP-u-ca-japanese`）は元号を選んで打つ。平成 31 年 5 月は令和元年 5 月になる
- 中国の旧暦とヘブライ暦は、打つときだけ西暦になる
- 年月日の読みは、ブラウザーが持つその言葉のもの。変えるなら `partLabels`
- `DateField` と `TimeField` で `locale` を書かないと、ブラウザーの欄になる。並びは使う人の設定に合い、スマホでは OS の選ぶ画面が出る
- `DateTimePicker` は日付と時刻を 1 つにしたもの。値は `2026-12-22T09:30`

## components-datepicker--countries

同じ日と時刻を、国ごとに。どれを変えても、値は 1 つなのでみんな変わる。

## components-datepicker--open

開いたままの見本。

## components-datepicker--with-time

`DateTimePicker` は、日付と時刻を 1 つにした欄です。値にタイムゾーンは付きません。
