## components-combobox

通过输入，从长列表中查找并选择。要选择多个，用 `MultiSelect`。

- 不区分全角和半角、大写和小写。日语输入时用来确认转换的 Enter 不会触发选择
- 列表中没有的文字不会保留：离开输入框时会恢复为已选的内容。如果要自由输入，用 `TextField`
- 在服务器上搜索时用 `onSearch` 接收文字，等待时把提示文字传给 `loading`
- 选项很少时，`Select` 更快

## components-combobox--open

展开状态的示例。

## components-combobox--new-ones

传入 `onCreate` 后，可以用 Enter 或列表的最后一行添加列表中没有的内容。`max` 指定最多可选的数量。
