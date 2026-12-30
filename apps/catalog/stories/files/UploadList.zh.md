## components-uploadlist

选中的文件的列表，放在 `DropZone` 或 `FileField` 的下方。

- 传入 `busy` 和 0 到 1 的 `progress` 时显示进度条。没有 `progress` 时，圆环会转动
- `error` 说明文件没有到达的原因。传入 `onRetry` 后会显示重新发送的按钮
- `done` 会给已到达的文件加上对勾。只是选中、还没有发送的文件不要传
- `onCancel` 停止正在上传的文件，`onRemove` 把文件从列表中移除
- 已到达和失败的文件会向屏幕阅读器播报一次。它本身不发送任何内容，由应用来发送

## components-uploadlist--default

一个知道大小、正在上传的文件，一个不知道大小的，一个失败的，一个已到达的。

## components-uploadlist--with-drop-zone

与 `DropZone` 一起使用：先选的文件正在上传时，仍然可以添加文件。
