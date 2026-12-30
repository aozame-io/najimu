## components-inlineedit

在原处变成输入框的文字，例如页面的标题或行里的名称。

- 点击它，或聚焦后按 Enter 开始编辑。按 Enter 或焦点离开输入框时保存，按 Escape 恢复原来的文字
- `onSave` 会收到新的文字。把它存到应用的状态里，再从那里发送
- 在整体提交的表单里，请使用 `TextField`

## components-inlineedit--empty

没有文字时，`placeholder` 说明这里该填什么。

## components-inlineedit--failure

保存期间（`busy`）已经显示新的文字。这个示例的第一次会失败：恢复原来的文字，旁边显示 `error`，再次编辑时输入框里是之前输入的文字。
