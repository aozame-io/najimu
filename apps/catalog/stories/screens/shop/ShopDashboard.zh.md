## examples-shop-overview--orders

同一应用的另一个页面：今天要从店里寄出的东西，按取件的顺序排列。

## examples-shop-overview

一个小商店的应用，可以直接复制使用，有仪表板和当天订单两个画面。侧栏从上到下贯通，顶栏只在内容上方。仪表板把带快捷选项的时间段（`DateRangePicker`）、带变化的数字（`Stat`）、`@najimu/charts` 的图表和每个人可自行排列的小组件（`Dashboard`）组合在一起，没有写任何 CSS。

- 顶部的时间段对所有小组件生效，每个小组件都会与上一期比较
- “排列”进入编辑。被移除的小组件可以用“撤销”或从菜单中找回
- 为每个人只保存 id 和大小，所以更改标题或增加小组件都不需要迁移

## examples-shop-overview--arranging

排列时：每个小组件都有手柄、角落和移除按钮。
