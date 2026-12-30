## components-mediaseek

播放器的滑轨：显示声音或视频播放到哪里，并可以移动。`MediaVolume` 是音量。两者都接收 `useMedia` 的值，`useMedia` 监听应用放置的 `<audio>` 或 `<video>`。

- 拖动时只有滑轨和旁边的时间在动。`onTimeChange` 只在松开时调用一次，所以途中声音不会卡顿
- 方向键每次移动 `step` 秒（5 秒）。Home 和 End 跳到两端
- 屏幕阅读器听到的是用文字表示的时间：“1分钟5秒钟，共 3分钟20秒钟”
- 在长度未知之前，滑轨不能移动，时间显示为 `-:--`
- `buffered` 在滑轨上画出文件已加载到哪里

## components-mediaseek--not-known-yet

长度未知之前。它占的位置不变，所以读取文件后周围不会移动。

## components-mediaseek--remaining

右端倒数剩余时间，音乐播放器常用这种形式。

## components-mediaseek--volume

静音时滑轨在 0。重新打开声音后，回到原来的音量。

## components-mediaseek--with-use-media

与 `useMedia` 一起使用：`<audio>` 由应用放置，钩子告诉你它的状态。曲子是在故事里生成的。
