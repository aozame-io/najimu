## charts-linechart

展示数值沿某个顺序（通常是时间）的变化：每个系列一条线。

- 显示指针所在位置上所有系列的数值，不需要脚本。同样的数值也在“数据表”里，读屏软件读的就是这张表
- 坐标轴从零开始，除非用 `min` 另行指定
- 像访问量和比率这样大小不同的两种量，要分成两张图表：数值轴只有一条

## charts-linechart--area

只有一个系列时使用 `area`：向下浅浅地填充到零线。

## charts-linechart--gaps

没有数值的行会让线断开，不会为它们编造数值。行数多时只写出部分名称。

## charts-linechart--percent

用 `min` 和 `max` 设定坐标轴的两端，用 `format` 设定数值的写法：这里是百分比。

## charts-linechart--before

带 `dashed` 的系列画成虚线：这里是用来和本周比较的上周。

## charts-linechart--happened

`events` 用带名称的竖线标出某一行发生的事。位置不够的名称会被截断，离得太近时只留下三角标记。名称在悬停时与数值一起显示，表格里也有。
