## components-menu

由按钮打开的操作列表。

- 位置以及打开和关闭（`hidden`、点击外部、Escape）由打开它的一方负责
- 有开关状态的项目要传入 `checked`。菜单保持打开，可以连续改变多项
- 传入 `href` 的项目是链接。删除类操作用 `tone="danger"`，目前不能做的用 `disabled`

## components-menu--own-button

`MenuDetails` 从你自己的 `<summary>` 打开列表，键盘操作与 `Menu` 相同。

## components-menu--kinds-of-items

前往页面的链接、目前不能做的事，以及删除操作。
