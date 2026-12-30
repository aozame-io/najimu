## components-sheetview

单独的 `CsvViewer` 表格，用于来自其他地方的行：电子表格、数据库。

- `rows` 是文本，或者行数加上一个返回单元格文本的函数
- `frozen` 的行和列始终可见，`merges` 是合并的单元格，高度或宽度为 0 会隐藏行或列
- `cell` 绘制单元格的内容，`cellStyle` 决定颜色和边框。内容不变时请保持函数不变
- 单元格只能查看。要编辑请用 `DataGrid`，较短的列表请用 `DataTable`

## components-sheetview--as-on-paper

合并的单元格、自己的颜色，以及高度不同的行。在深色主题中表格仍保持浅色。
