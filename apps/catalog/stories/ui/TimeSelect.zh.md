## components-timeselect

从浏览器的列表中选择时间，或者年份和月份。

- `TimeSelect` 列出从 `min` 到 `max`、每隔 `step` 分钟的时间，用于营业时间或预约时段。需要精确到任意分钟时用 `TimeField`
- `MonthSelect` 是一个月份列表和一个年份列表，例如卡片的到期月份。要选到某一天时用 `DatePicker`
- 无论哪种语言，值都是 `09:30` 和 `2026-03`。列表里的文字随 `locale` 变化

## components-timeselect--month

`MonthSelect`：在月份和年份都选好之前，值是 undefined。

## components-timeselect--none-chosen

传入 `placeholder` 后，一开始不选中任何时间。
