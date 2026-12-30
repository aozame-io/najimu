## components-toolbar

工具栏的组件。

- `ToolButton` 只有图标。在 `label` 中也写上快捷键（`Zoom in [⌥ +]`）
- 选择一个用 `ToolSelect`，选择多个用 `ToolMenu`。用 `MenuField` 可以在复选框下方放输入框
- 需要 `ToolButton` 没有的属性（`aria-expanded` 等）时用 `Tool`。高度相同，里面放图标或简短的文字
- 较窄的工具栏使用 `size="s"`。用手指操作时，工具仍然较高
- 只在作用不同的分组之间放 `ToolSeparator`

## components-toolbar--fields

在复选框下方放输入框。选择后不会关闭，可以连续改变多项。

## components-toolbar--small

用于较窄的工具栏，或放在行的末尾。

## components-toolbar--icon-only

只是偶尔改变的内容用 `iconOnly`。值显示在名称和工具提示中，选中期间按钮会带有颜色。
