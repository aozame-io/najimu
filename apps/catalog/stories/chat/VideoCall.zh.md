## components-videocall

带画面的通话：在可用的空间里尽量大地显示参加的人，下方是操作按钮。

- 连接（WebRTC 或通话服务）由应用建立，并传入每个人的 `stream`。组件只显示画面、播放声音，不向任何地方发送
- 只有两个人时，自己的画面在角落里缩小显示。共享的屏幕会自动放大，其他人也可以用图钉放大
- 按钮只在传入对应的函数时出现：`onMuteChange`、`onCameraOffChange`、`onSharingChange`、`onHandRaisedChange`、`onEnd`
- 麦克风和摄像头用 `useCallMedia` 打开，屏幕用 `useScreenShare`
- 它会占满给定的高度

示例中的人都是图画，不会使用你的摄像头和麦克风。

## components-videocall--calling

对方还没有接听。可以用 `stateLabel` 换成别的说法。

## components-videocall--many

超过 `max` 的人在后面的页中，但所有人的声音都能听到。

## components-videocall--meeting

人多时会自动排列，让每个画面尽可能大。正在说话的人有边框，需要知道的信息显示在画面上。

## components-videocall--refused

摄像头和麦克风未获允许时，会说明接下来该做什么。按按钮可以重试。

## components-videocall--shared-screen

共享的屏幕也是 `people` 中的一项，加上 `screen` 即可。它会自动放大，而且不会被裁切。
