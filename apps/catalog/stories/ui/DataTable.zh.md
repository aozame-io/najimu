## components-datatable--in-pages

`pageSize` 把全部行分成多页。重新排序后回到第一页。

## components-datatable--load-more-button

行分批到达，这里用按钮加载。这样的表格请在服务器上排序和筛选。

## components-datatable

可以排序、筛选和选择行的表格。只是查看的话用 `Table`。

- 给列加上 `value`，表格就会按它排序和筛选。`filter` 会在列头放上筛选
- 没有 `value` 时，由你的应用或服务器完成：监听 `onSort` 和 `onFilter`，并按要显示的样子传入 `rows`
- 第一列是行的名称。数字列用 `end` 对齐到末尾
- 分页时，在其他页面选中的内容会保持选中
- 列的 `total` 会在最后加上合计行，`details` 让行可以展开，`hideable` 让列可以隐藏

## components-datatable--filtered

列的筛选从列头的按钮打开。表格下方显示剩下的行数。

## components-datatable--sorted-by-you

像服务器那样，由应用来排序：列没有 `value`。

## components-datatable--show-first

`showFirst` 会先隐藏长表格的其余行。排序、筛选和合计仍然针对全部行。

## components-datatable--many-rows

一万行中，页面上只有看得见的部分附近的行。`wholeUpTo` 决定多少行以内全部放置。

## components-datatable--totals-and-details

合计行、可展开的行和可隐藏的列。
