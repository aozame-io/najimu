## components-chatassistant

与助手对话时，除消息之外要显示的内容。它们都放在 `ChatMessage` 里。

- `ChatReasoning` 把助手的思考过程折叠起来。内容到达期间保持展开
- `ChatTool` 是一次搜索、计算或对其他服务的调用：进行到哪一步、传入和返回了什么；应用需要时，会在运行前先询问
- `ChatSources` 列出回答所依据的网页。不是网页地址的不会成为链接
- `ChatBranch`、`ChatFeedback` 和 `CopyButton` 放在消息的 `actions` 里，`ChatEdit` 放在用户自己那条消息的位置
- 它们都不与模型通信：无论用哪家服务，都由应用把模型发来的内容交给组件

## components-chatassistant--default

把所有组件连在一起的画面，也用到了原有的组件：对话列表是 `NavList`，模型用 `Select` 选择，回答由 `@najimu/markdown` 的 `Markdown` 绘制。回复会先思考、搜索，并在写入日历前询问。这里不会调用任何模型。

## components-chatassistant--tools

工具的各种状态。有内容的工具按一下即可展开。

## components-chatassistant--approval

等待用户回答的工具。回答后按钮会消失，所以焦点移到工具上。在 `ChatMessages` 里，问题出现时和工具之后的结果都会读给屏幕阅读器。

## components-chatassistant--thought-and-sources

助手的思考过程和回答所依据的网页：展开之前各占一行。

## components-chatassistant--reply-actions

回复下方是回复的各个版本，以及回答好不好的按钮。上方是打开后可以修改的问题。
