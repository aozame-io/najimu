## components-selectionbar

显示选择了多少行或文件，以及可以对它们做什么。

- 放在 `FileBrowser` 或 `DataTable` 上方，选择 0 个时也保留：高度不变，下面的内容不会跳动。这时显示 `idle`
- 所选数量变化时，屏幕阅读器会读出
- 两三个操作用 `emphasis="quiet"` 按钮，其余放进 `Menu`

## components-selectionbar--nothing-chosen

没有选择任何内容时显示 `idle`。
