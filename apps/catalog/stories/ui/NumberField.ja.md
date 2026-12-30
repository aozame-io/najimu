## components-numberfield

量を入れる欄です。打っても、ボタンや上下の矢印で増減してもよい。

- `min`・`max`・`step` は HTML と同じ。ボタンと矢印は、その範囲を出ない
- 電話番号や郵便番号のように、増減しない番号は `TextField` に `inputMode="numeric"` を付ける
- だいたいでよい値は `Slider`
