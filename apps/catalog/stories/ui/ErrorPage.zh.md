## components-errorpage

整个页面或页面的一部分无法显示时的画面。

- `kind` 决定插图和文字。文字按 `UiProvider` 的语言显示，写了 `title` 和里面的文字就会替换它们
- 写清楚接下来该做什么，并在 `actions` 中放一个出口：重试、返回、登录等
- 不要责怪读者。代码和堆栈信息不要写进正文：`code` 和 `details` 是给报告和排查的人看的
- 不需要客户端 JavaScript。出现 500 时服务器可以直接发送，离线时 Service Worker 也可以显示

## components-errorpage--drawing-alone

`ErrorArt` 只有插图，用于您自己的布局。它不会向屏幕阅读器传达任何内容，所以要把文字放在旁边。

## components-errorpage--kinds

每种 `kind` 的插图和文字。在工具栏切换语言，可以阅读其他语言的文字。

## components-errorpage--own-content

什么时候恢复、该问谁，这些只有您的应用知道的事，用自己的文字来写。文字里可以放链接。

## components-errorpage--part-of-a-page

`compact` 用于页面的一部分。页面的其他地方还能用，所以标题的 `level` 要比页面的标题低一级。如果它出现在用户的操作之后，加上 `alert`，出现时就会被读出来。

## components-errorpage--whole-window

加上 `fill` 后，它和窗口一样高，文字位于正中。

## components-errorpage--details

`details` 用来放技术信息。它默认折叠，所以页面对每个人读起来都一样；报告错误的人可以展开并复制。
