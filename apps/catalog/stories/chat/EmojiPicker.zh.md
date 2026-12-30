## components-emojipicker

列出所有可选的表情符号，并可按名称搜索。

- 表情符号由设备绘制，不附带图片和字体。设备没有图形的表情符号会被去掉，因此不会出现空方框
- 名称和搜索词有英语、日语和中文三种，由应用的语言决定。选择器第一次显示时才加载，没有选择器的应用不会加载
- 在搜索框中，下箭头键移到表情符号，Enter 选择找到的第一个。在表情符号中用箭头键移动，Home 和 End 移到行的两端
- 最近使用的表情符号和肤色由应用保存：`onRecentChange`、`onToneChange`
- `EmojiButton` 在按钮旁边打开选择器。`insertAtCaret` 把表情符号输入到输入框

## components-emojipicker--as-a-reaction

消息下方的回应：带计数的按钮是应用自己的，`EmojiButton` 用来添加新的回应。

## components-emojipicker--in-a-chat-field

放在聊天输入框的工具栏里：把 `EmojiButton` 放进 `tools`，`insertAtCaret` 把表情符号输入到光标原来的位置。选择器关闭，焦点回到输入框。

## components-emojipicker--japanese

日语的例子：语言由 provider 的语言决定，名称、分组和搜索都是日语。平假名能找到片假名的词，英语单词也能找到表情符号。

## components-emojipicker--recent-and-tone

最近使用的表情符号排在最前。肤色会用于所有可以带肤色的表情符号。
