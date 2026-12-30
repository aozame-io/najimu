## components-tabs

在同一个位置切换显示的内容。始终有一个处于选中状态。

- 所选标签的内容放进 `TabPanel`，把 `Tabs` 的 `id` 传给它的 `tabs`
- Tab 键只会到达已选的标签。用左右方向键、Home、End 选择其他标签
- 宽度不够时横向滚动
- 加上 `vertical` 后，在内容旁边纵向排列

## components-tabs--vertical

在内容旁边纵向排列。用上下方向键移动。

## components-tabs--disabled

有一个现在不能选的标签页。方向键会跳过它。

## components-tabs--own

`Tabs` 的 props 不够用时，用 `TabList` 和 `Tab` 自己组合。
