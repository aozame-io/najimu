## components-playerbar

音乐播放器的播放条，一直留在应用的底部。曲目的顺序和应用的 `<audio>` 由 `usePlayer` 保管，播放条显示它给出的值。

- 一首曲子播完后，按随机播放和循环的设置播放下一首。循环按钮每按一次，依次切换为关闭、全部曲目、单曲
- 上一首按钮回到曲子的开头。曲子开始后的 3 秒内，则跳到上一首
- 宽度窄时只显示曲名、播放和下一首，上方的细线表示播放进度。在窄的地方使用时请传入 `onOpen`，以便打开带有其余操作的大画面
- 曲子等待数据时，播放按钮的边缘有一个圆环转动。无法播放的曲子会显示说明和重试按钮
- `Cover` 是曲目或专辑的方形封面。没有图片时画一个音符

## components-playerbar--cannot-play

文件无法读取时。文字是播放条自带的，或者应用传给 `error` 的。

## components-playerbar--covers

单独使用 `Cover`：有图片时、没有图片时，以及用于艺人的圆形。

## components-playerbar--narrow

在手机上的样子：曲名、播放和下一首。按封面和曲名会打开大画面。

## components-playerbar--with-track-list

上方放了 `TrackList` 的专辑页面示例：按一首曲子，就在播放条里播放。
