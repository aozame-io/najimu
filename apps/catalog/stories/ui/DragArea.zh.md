## components-dragarea

让你自己的元素可以拖放。用 `dragList` 标记列表，用 `dragItem` 标记项目，用 `dropPlace` 标记接收项目的位置。`onMove` 和 `onDrop` 告诉你发生了什么，`moveItems`、`moveBetween` 和 `moveInTree` 由此得出新的数据。

每个项目还可以用手指、`DragHandle` 上的方向键，以及按下手柄后打开的菜单来移动。屏幕阅读器会读出它移到了哪里。

## components-dragarea--default

由用户决定顺序的列表。

## components-dragarea--board-of-columns

卡片在列之间移动，列本身也可以排序。`group` 把两者分开。

## components-dragarea--tree-of-pages

列表在项目里面：页面可以放在其他页面之间，也可以放到某个页面上。

## components-dragarea--selected-together

点击选中几个，拖动其中一个，全部一起移动。带星的不能放进回收站。

## components-dragarea--rows-and-columns

在表格中，用一条线显示行或列会去哪里。

## components-dragarea--placed-freely

`onDrop` 说明在这个位置中的哪里松开。方向键可以推动图形。
