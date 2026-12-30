## components-conversationlist

消息应用的对话列表。每一行显示最后一条消息、正在输入的提示或未发送的草稿，以及未读数量。

- 顺序由应用决定：先放置顶的对话，再按从新到旧排列
- 每一行是按钮，传入 `href` 时是链接。图标和圆点的含义也会以文字告诉读屏软件
- 对对话的操作以 `Menu` 的形式放在 `actions` 中
- `loading` 和 `error` 的文字代替对话显示。已有对话时，显示在它们下方

## components-conversationlist--actions

每一行的末尾都有一个 `Menu`。

## components-conversationlist--nothing

第一个对话开始之前，或者搜索没有结果时。

## components-conversationlist--loading

正在获取对话时。

## components-conversationlist--failure

已有的对话会保留。传入 `onRetry` 后会显示重试按钮。
