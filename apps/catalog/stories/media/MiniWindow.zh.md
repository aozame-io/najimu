## components-miniwindow

向下滚动或打开其他页面时，让内容在角落里继续播放的组件。

- 用 `MiniWindowHost` 把所有页面包起来（只用一次），用 `useMiniWindow().show()` 交给它要播放的内容，用 `MiniWindowSlot` 标出它在页面中的位置
- 位置有一半在屏幕上时，内容就在那里。否则它移到角落，并带有放回原处、移到另一个角、变大和关闭的按钮
- 内容只绘制一次，也不会在文档中被移动，所以视频不会从头开始

## components-miniwindow--corner

`corner` 是它最初所在的角。
