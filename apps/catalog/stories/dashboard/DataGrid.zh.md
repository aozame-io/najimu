## components-datagrid

像电子表格一样使用的表格。

- 方向键在单元格之间移动。Home 和 End 移到行的两端，同时按 Ctrl 则移到第一个和最后一个单元格
- 按 Enter、F2、双击，或者直接输入文字，都可以编辑单元格。Enter 保留修改并移到下方，Tab 移到旁边，Escape 放弃修改。Delete 清空单元格
- 列用 `edit` 说明如何编辑：文字、数字，或几个选项之一。没有 `edit` 的列，单元格只能读，例如合计
- 值都是字符串。`onEdit` 会收到新的值，由应用检查后放进行里

## components-datagrid--sorting-and-adding

按下 `sortable` 列的标题会调用 `onSort`，按下方的按钮会调用 `onAdd`。排序和添加由应用完成；新行无论在哪里都会获得焦点。
