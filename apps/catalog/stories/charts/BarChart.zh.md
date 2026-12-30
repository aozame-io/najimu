## charts-barchart

把数量并排比较：`data` 的每一行画一组柱子。

- 指针移到一组柱子上时显示数值，不需要脚本。同样的数值也在“数据表”里，读屏软件读的就是这张表
- 各系列按顺序使用 8 种图表颜色。名称显示在图例中，因此不只靠颜色传达含义
- 它来自 `@najimu/charts`，是 `@najimu/ui` 之外的独立包

## charts-barchart--grouped

两个系列在每组中并排，图例说明哪个是哪个。

## charts-barchart--stacked

加上 `stacked` 后，各系列成为一根柱子的各个部分，柱子的高度是它们的总和。

## charts-barchart--line-over

带有 `shape: 'line'` 的系列画成柱子上方的线，与柱子共用数值轴，也不计入堆叠。这里是 7 天的平均值。

## charts-barchart--below-zero

小于零的数从零线向下延伸。这里用 `format` 把数值写成金额。

## charts-barchart--many-rows

行数多时柱子变细，只写出部分名称，在较窄的地方写得更少。没有数值的行没有柱子。

## charts-barchart--long-names

较长的名称会写到自己位置的外面。最后一个名称不超出图表的右端。

## charts-barchart--loading

获取数据期间，`loading` 的文字显示在图表的位置上，高度相同。已有的行会保留，文字显示在下方。

## charts-barchart--failure

`error` 说明什么没有获取到。传入 `onRetry` 后会显示重试按钮。

## charts-barchart--goal

`marks` 在重要的数值（如目标）处画一条线。数值轴会延伸到这条线，屏幕阅读器也会读到它。

## charts-barchart--notes

`note` 在每个数字之后加上简短的说明，悬停时和表格中都会显示：这里是比例对应的电话总数。

## charts-barchart--colors

`rowColor` 给单根柱子上色，`rowColors` 说明颜色的含义：显示在图例、悬停提示和表格中。

## charts-barchart--pressed

传入 `onOpen` 后每一处都可以按下。Tab 键只停一次，之后用方向键移动。

## charts-barchart--shares

使用 `stacked="share"` 时每根柱子一样高，各部分是占整体的比例。
