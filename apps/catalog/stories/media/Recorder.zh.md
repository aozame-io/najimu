## components-recorder

用麦克风录音：语音消息、备忘、朗读的回答等。

- 按下按钮开始。第一次使用时，浏览器会询问是否允许使用麦克风。录音期间会显示音量和时间。按停止按钮结束，按叉号按钮丢弃录音
- 录好的声音可以试听、重录或删除
- `onRecord` 把录音交给应用：`blob`、`type`、`extension`（iPhone 写出 `m4a`，其他大多是 `webm`）、`seconds` 和 `levels`。组件不会把它发送到任何地方
- 麦克风无法使用时，会显示原因和接下来该做什么

这一页的故事不会录下真实的声音：由一个替身代替麦克风给出音量。

## components-recorder--bars

单独使用 `Waveform`，可以用竖条按时间显示声音的大小。传入 `progress` 后，已播放的部分会着色。竖条本身不能按，播放按钮放在旁边。

## components-recorder--limited

传入 `maxSeconds` 后，到了这个秒数会自动停止，时间旁边会显示上限。

## components-recorder--refused

麦克风没有被允许时，原因和接下来该做什么会作为警告显示。要换成别的文字，请传给 `errors`。
