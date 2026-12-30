## components-table

把同类事物排在一起比较的表格。如果每个事物只有一个项目，用普通列表。

- 在 `label` 中写明是什么列表
- 作为行名称的单元格用 `<th scope="row">`
- 宽度不够时，只有表格内部横向滚动。在手机上，行的名称始终可见

## components-table--narrow

在手机上，第一列保持可读的宽度，其他列横向滚动时始终可见。

## components-table--low-rows

`compact` 用于空间较小的面板。在触摸屏上与其他表格的行高相同。

## components-table--stacked

设置 `narrow="stack"` 后，表格放不下时，一行的单元格会上下排列。`TableSection` 是下面这些行的标题。
