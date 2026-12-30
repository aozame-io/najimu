## components-drawarea

在照片、PDF 页面、图纸等内容上画线和写字。可用于在照片上标出需要维修的地方、修改草稿，或回答“哪里疼？”。

- `onChange` 给出的绘图是普通数据，可以直接保存，传给 `value` 就会再次显示。元素大小改变后位置仍然对应
- 绘制时可以用两根手指滚动页面。使用手写笔时，手碰到屏幕不会画出线条
- 使用键盘时，方向键移动标记，按 Enter 开始绘制，再按一次结束
- `drawingSvg` 可以把绘图变成图片

## components-drawarea--default

可以在上面绘制的照片。

## components-drawarea--read-only

只查看保存过的绘图。下面的内容可以操作。

## components-drawarea--kept-by-the-app

由应用保存绘图，并导出为图片。

## components-drawarea--over-anything

不只是照片，任何内容上都可以绘制。工具和颜色由应用选择。
