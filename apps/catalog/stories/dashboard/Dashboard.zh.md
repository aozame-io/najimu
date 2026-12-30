## components-dashboard--enlarging

使用 `enlargeable` 可以把小组件放大到整个页面。`children` 通过 `isLarge` 得知。

## components-dashboard

并排的小组件：数字、图表、列表。在 `editing` 时，每个人可以按自己的需要排列。

- 拖动手柄移动小组件，拖动角落调整大小。按 Escape 取消
- 在手柄和角落上按方向键，效果相同
- 对于两者都不能用的人，按下手柄会出现效果相同的按钮

空间足够时有四列，然后是两列、一列，顺序始终不变。小组件是应用状态中的一个列表：`onChange` 会传回整个列表，可以直接保存。

## components-dashboard--actions

不在编辑时，`actions` 在标题行末尾放置内容。

## components-dashboard--no-widgets

所有小组件都移除后，显示 `empty`。
