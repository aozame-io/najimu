## components-datepicker

日期和时间的输入框。

- `DateField`：只能输入。适合生日这样久远而已知的日期
- `DatePicker`：想看着星期来选择时使用。也可以输入
- `DateRangePicker`：从某天到某天。用 `Fieldset` 写明是什么期间
- `TimeField`：时间。值的格式是 `09:30`

它们都跟随 `locale`：年月日的顺序、分隔符、数字、12 小时制或 24 小时制、历法都会改变。值始终是 `2026-12-22` 和 `21:05`。

- 数字可以用全角输入，也可以用当地的数字。输完一部分会自动进入下一部分。上下方向键每次改变 1
- 日本年号（`ja-JP-u-ca-japanese`）先选择年号再输入。平成 31 年 5 月会变成令和元年 5 月
- 中国农历和希伯来历只在输入时使用公历
- 年月日的读法来自浏览器中该语言的说法。要改变时用 `partLabels`
- `DateField` 和 `TimeField` 不写 `locale` 时会使用浏览器自带的输入框：顺序跟随用户的设置，手机上会显示系统的选择界面
- `DateTimePicker` 把日期和时间合在一起，值为 `2026-12-22T09:30`

## components-datepicker--countries

同一个日期和时间在不同国家的样子。它们共用一个值，改变任何一个，其他的也会改变。

## components-datepicker--open

展开状态的示例。

## components-datepicker--with-time

`DateTimePicker` 把日期和时间合在一个控件里。值不带时区。
