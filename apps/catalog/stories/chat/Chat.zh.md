## components-chat

与助手或其他人的对话：消息列表，以及下方的输入框。

- `Chat` 是外框，需要一个高度。`ChatMessages` 可以滚动，回复到达期间会停在末尾。读的人向上滚动后就不再移动，可用按钮回到末尾
- 带 `streaming` 的 `ChatMessage` 还在陆续到达。屏幕阅读器会在整条消息到齐时读一次
- 在 `ChatInput` 中，按 Enter 发送，Shift+Enter 换行。确认中文或日文输入的 Enter 不会发送。在手机上 Enter 是换行，用按钮发送
- 组件不会向任何地方发送内容：`onSend` 把文字交给应用。Markdown 也由应用来绘制

## components-chat--suggestions

开始时还没有消息：用按钮告诉用户可以问什么。

## components-chat--files

传入 `onFiles` 后会显示文件按钮，也可以粘贴和拖放文件。文件由应用保存，并通过 `attachments` 显示。

## components-chat--people

多人对话时，用 `named` 显示是谁写的，还可以加上 `Avatar` 和时间。

## components-chat--states

不带气泡的长回答（`plain`）、没有发出去的消息（`error`，有 `onRetry` 时显示重试按钮）、正在发送的消息（`busy`），以及正在到达的回复。

## components-chat--loading

更早的消息出现在其他消息的上方，`ChatMessages` 的 `loading` 和 `error` 也显示在那里。`ChatAttachment` 显示已到达多少（`busy`、`progress`），或没有到达的原因（`error`）。
