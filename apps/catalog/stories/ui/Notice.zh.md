## components-notice

一句不希望用户错过的话。放在相关内容的正上方。

- 除了颜色，图标也能表明种类
- 有解决办法时，在 `actions` 中放按钮
- 内容超过一句话时加上 `title`。传入 `onClose` 就会显示关闭按钮；必须先解决的问题不要传
- "已保存"这类只显示片刻的内容放进 `NoticeArea`。`NoticeArea` 为空时也要保留在页面上。由你负责移除，并留出阅读的时间（建议 5 秒以上）
- 要原样显示失败的内容时，用 `ErrorBox`

## components-notice--title-and-action

在狭窄的地方，按钮会自动移到文字下方。关闭按钮留在文字旁边。

## components-notice--with-title

较长文字上方的 `title`，以及关闭按钮。通知由你在 `onClose` 中移除。
