## components-voicecall

与助手或他人的语音对话：轮到谁、随声音变化的图形、正在说的内容的文字，以及静音和结束按钮。

- `state` 表示轮到谁：`listening`（使用者可以说话）、`thinking`（正在生成回答）、`speaking`（正在播放回答）。`level` 是当前听到的声音的大小
- `caption` 是正在说的内容的文字：给听不到的人，以及身处嘈杂环境的人看
- 状态变化时会告诉屏幕阅读器。字幕不会：声音已经在说了
- 组件只负责显示。打开麦克风（`useMicrophone`）、把声音发送到服务器或模型、播放回答，都由应用来做。`useVoiceLevel` 可以从流中测出 `level` 的值

这一页的故事不听也不说：由一段脚本来改变状态。

## components-voicecall--refused

麦克风没有被允许时，用 `error` 说明原因，按钮可以重新开始。

## components-voicecall--states

单独的 `VoiceOrb`，按状态排列。`listening` 是空心的环，`speaking` 是实心的圆，不靠颜色也能区分。旁边没有文字说明状态时，请加上 `label`。

## components-voicecall--transcript

到目前为止说过的内容，作为聊天消息放在下方。回答在播放期间显示为字幕。
