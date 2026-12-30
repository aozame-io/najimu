## charts-donutchart

用圆环显示整体中的各个部分，旁边列出每个部分的数字和占比。

- 用于总和有意义的几个部分，最多约六个。小的部分合并为“其他”
- 要比较很多项时，请用 `BarList`：长度比角度更容易比较
- 圆环旁的列表写出了所有数字，不必把指针移上去。屏幕阅读器读的也是这个列表

## charts-donutchart--reached

`total` 在中间显示别的内容，`color` 用来选颜色：这里是目标的完成度。

## charts-donutchart--loading

获取数据期间，`loading` 的文字显示在圆环的位置上，高度相同。

## charts-donutchart--pressed

传入 `onOpen` 后，各部分及其名称都可以按下。
