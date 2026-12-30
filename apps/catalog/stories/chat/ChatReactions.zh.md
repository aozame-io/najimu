## components-chatreactions

人与人交流所需的组件，与 `Chat` 的组件一起使用：回应、回复、已读、正在输入、提及。把它们全部组合起来的界面见 `Examples/Messaging app`。

- `ChatReactions` 和 `ChatReceipt` 放在 `ChatMessage` 的 `actions` 中，`ReactionButton` 放在 `tools` 中，`ChatQuote` 放在正文的开头
- `ChatText` 绘制带链接和提及的纯文本。用 `ChatMentions` 包住 `ChatInput` 后，输入 `@` 会打开人员列表
- `ChatDivider` 和 `ChatEvent` 放在消息之间，`ChatTyping` 放在消息下方

## components-chatreactions--default

按一下添加回应，再按一下收回。末尾的按钮可以添加另一个回应。

## components-chatreactions--mentions

输入 `@` 打开列表。用方向键移动，Enter 或 Tab 选定，Escape 关闭。

## components-chatreactions--quotes

消息中的引用、输入框上方带取消按钮的引用，以及置顶的消息。

## components-chatreactions--receipts

已到服务器、已送达对方、已读。群组中可以显示已读人数，或者显示是谁。

## components-chatreactions--talk

同一个人连续写的消息不再显示名字（`joined`）。未读消息从一条线开始，对话中发生的事以小字显示在中间。提及读者本人的地方会突出显示。

## components-chatreactions--writing

一个人、两个人，以及名字放不下的人数。没有人输入时，这一行的高度不变。
