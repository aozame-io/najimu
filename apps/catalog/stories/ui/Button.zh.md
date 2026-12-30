## components-button

执行操作的按钮。用动词写明"会发生什么"。

- `emphasis="strong"` 用于当前界面中最重要的操作，只放一个。工具栏和行内用 `quiet`（没有边框，只有文字）。行很窄时再加上 `size="s"`
- 会删除内容的操作用 `tone="danger"`。只有真正执行删除的最后一个按钮才同时用 `strong`，`ConfirmDialog` 默认如此
- 提交表单的按钮要写 `type="submit"`（不写则是 `button`）
- 打开或关闭对话框时，不用 `onClick`，而是把对话框的 `id` 传给 `opens` / `closes`
- 按下后需要等待时用 `busy`。焦点保持不动，再按一次也不会发生任何事
- 在行或表格等狭小的地方用 `IconButton`。看起来像按钮的链接用 `ButtonLink`
- 后退和前进这类为同一件事服务的按钮，可以用 `ButtonGroup` 连在一起。在 `label` 中写明它们的共同用途

## components-button--group

连成一个形状，两个按钮之间只有一条线。`label` 只会被读一次。

## components-button--all-kinds

突出程度有三级，每一级都有普通的和用于删除的两种。

## components-button--icon-only-pressed

`pressed` 用于会保持按下状态的按钮，例如正在使用的筛选。

## components-button--in-a-row

大小相同时，能排在一行里的组件都与按钮一样高。

## components-button--on-a-screen

只有真正执行删除的最后一个按钮是红色实心。通向它的按钮只有文字是红色。

## components-button--close

用于一次显示很多内容的应用。传入了 `tokens={{ controlHeight: 28, fontSize: 14, space: 6 }}`。
