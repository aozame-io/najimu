## charts-timeserieschart

显示随时间变化、需要持续观察的数字：绘图区是一个时间段，行可以在其中的任何时间。

- 指针处显示该时间的数字，方向键效果相同。按 Escape 收起
- 按下图例中的名称会隐藏该系列，数值轴随之变化
- 线上的空缺表示那时没有测量

## charts-timeserieschart--incident

触发警报的数值线、之前的发布，以及恢复正常之前的时间。

## charts-timeserieschart--stacked

同一个总和的各部分逐层堆叠：所有请求，按结果分类。

## charts-timeserieschart--bars

每行一根柱子，适合按分钟计数的内容。

## charts-timeserieschart--logarithmic

使用 `log` 时，小数字和大数字都能看清。

## charts-timeserieschart--many

十二台主机一天的数据，每十秒一行，约十万个数字。不会遗漏任何峰值。

## charts-timeserieschart--together

同一 `group` 的两个图表：指针所在的时间在两者中都显示。在其中一个上拖动可选中一段，应用再把它作为 `from` 和 `to` 传给两者。用键盘时，Shift 加方向键选中，Enter 放大。
