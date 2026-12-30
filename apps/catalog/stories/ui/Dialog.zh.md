## components-dialog

只在必须先得到回答才能继续时使用。

- 用 `<Button opens="id">` 打开，用 `<Button closes="id">` 或 Escape 关闭。没有 JavaScript 也能工作
- 标题用动词写明接下来要做什么。按钮放进 `DialogActions`，表示继续的按钮放在最后

## components-dialog--fullscreen

占满整个窗口，用于播放或演示。标题只给屏幕阅读器。
