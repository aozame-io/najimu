## components-colorscale

由一种颜色得到的颜色，用于搭建主题：`ColorScale` 给出它的深浅色阶，`ColorHarmony` 给出与它搭配的颜色，`ColorContrast` 说明用它写的文字能否看清。每一个都可以用 `value` 单独使用，放在 `ColorGroup` 里则跟随组里的颜色。

- 每种颜色都附有代码，对比度同时用文字和记号表示：绝不只靠颜色
- 色阶的明度在视觉上是均匀的，所以两种颜色的第 3 级大致一样亮
- 不需要界面、只要数值时，`colorScale`、`colorHarmony` 和 `contrastOf` 给出同样的结果
- 把颜色放进主题之前，先用 `ColorContrast` 检查它上面的文字

## components-colorscale--contrast

用这种颜色写的文字在白底上能否看清，以及反过来的情况。

## components-colorscale--five-steps

较少的色阶。

## components-colorscale--harmony

与一种颜色搭配的颜色，并带有选择取色方式的列表。

## components-colorscale--steps

从最浅到最深的 11 级。原来的颜色也是其中一级，并带有标记。

## components-colorscale--with-picker

与选择器放在同一个组里：色阶、搭配色和对比度都跟随所选的颜色。
