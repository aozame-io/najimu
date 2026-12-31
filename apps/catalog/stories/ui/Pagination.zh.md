## components-pagination

通往长列表其他页面的链接。

- 它们是链接，地址写在 `href` 中，所以可以在新标签页打开，没有 JavaScript 也能工作
- 想不重新加载页面就切换时，再传入 `onChange`。内容切换后，把焦点移到列表的标题

## components-pagination--without-addresses

用于页码不在地址中的列表。省略 `href` 时，页码是按钮。
