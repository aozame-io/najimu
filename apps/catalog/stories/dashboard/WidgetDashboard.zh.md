## components-widgetdashboard

由用户自己组合的仪表盘。可用的小组件由应用提供。在 `editing` 期间：

- 从侧面的列表把卡片拖到任意位置，点按也可以添加
- 拖动小组件来移动，拖动边或角来调整大小。按 Escape 取消
- 点按小组件，另一侧会出现编辑面板，可以更改它的内容
- 在小组件和角上按方向键作用相同，按 Delete 移除

小组件的每条边都在网格的圆点上：仪表盘越宽，圆点越多。变小时显示得更少，不能再少时就不会再变小。空间不足时，小组件依次排列；空间恢复后回到原来的位置。

## components-widgetdashboard--larger-cells

`cells` 可以把格子变大，让仪表盘的调整更简单。每个小组件也可以有最小和最大的大小。

## components-widgetdashboard--long-lists

空间不足以按原样显示时，小组件依次排列，高度随内容增加。每天行数不同的表格也不会被截断。更适合滚动的列表，可以用 `maxSize` 限制高度。加上 `grows` 后，在宽的地方也会变高，下方的小组件会让出位置。

## components-widgetdashboard--own-editor

`editor` 在 `fields` 下方放置你自己的控件。

## components-widgetdashboard--no-widgets

没有小组件时显示 `empty`。
