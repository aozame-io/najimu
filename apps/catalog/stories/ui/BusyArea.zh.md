## components-busyarea

在用户的操作（保存、发送）结束之前，让表单或页面的一部分保持原样的组件。

- 里面的内容不能修改也不能点击，所以不会重复发送。已输入的内容会保留，焦点留在按下的按钮上
- `label` 会立即告知屏幕阅读器，0.3 秒后才显示在画面上。马上结束的操作什么也不显示
- 结束后，用提示条或 `Notice` 告知结果。失败后一切都可以再次使用，已输入的内容也还在
- 传入 `onCancel` 会显示一个停止按钮。`page` 会停住整个页面，只用于不能被打断的操作
- 正在获取内容时，请使用 `loading` 或 `Loading`

## components-busyarea--failure

按下按钮后表单停住，得到回应后恢复。焦点仍在按钮上，失败后可以接着已输入的内容继续。

## components-busyarea--whole-window

加上 `page` 后，整个页面会像对话框那样停住，结束后焦点回到原处。按 Escape 等于按下停止按钮。没有 `onCancel` 就无法退出，所以只用于几秒内结束的操作。

## components-busyarea--whole-window-locked

没有 `onCancel` 时，什么都不能关闭它：无论按多少次 Escape，还是按手机的返回键，都一样。

## components-busyarea--with-action

传入 `onCancel` 后，提示中会出现一个按钮。停住期间只有这个按钮可以使用。
