## components-stagelayout

一个大画面，旁边再放一样东西，就像直播视频的页面：视频、聊天，以及下方的说明。

- `stage` 可以是任何内容：`Video`、通话、幻灯片或 `MiniWindowSlot`
- `aside` 可以关闭再打开，已经输入的内容会保留。在窄的地方，它位于 `stage` 下方
- `wide` 是影院模式。按钮在播放器里：由 `Video` 的 `onTheaterChange` 设置

## components-stagelayout--theater

`stage` 占满整个宽度。放不下两者时，聊天移到它的下方。

## components-stagelayout--closed

`defaultAsideOpen={false}`：用一个按钮打开。

## components-stagelayout--small-window

把 `MiniWindowSlot` 作为 `stage` 时，播放器会多一个小窗口按钮；滚动到看不见时，它也会移到小窗口。它从左边开始，不会挡住聊天。
