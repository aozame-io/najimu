## components-numberfield

输入数量的输入框。可以直接输入，也可以用按钮或上下方向键增减。

- `min`、`max`、`step` 与 HTML 相同。按钮和方向键不会超出这个范围
- 电话号码、邮政编码等不会增减的号码，用 `TextField` 加上 `inputMode="numeric"`
- 大致的值就可以时，用 `Slider`
