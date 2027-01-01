## data-treeheadings

带有可折叠小标题和行菜单的 `Tree`。

- 加上 `collapsible` 的小标题可以展开和折叠，方向键也能移到它上面。没有放进 `expanded` 的会以折叠状态开始
- 传入 `menu` 后，每行都有一个菜单按钮，只生成打开的那一个
- `label` 用别的方式绘制标题，`name` 是屏幕阅读器读出的名称
- `panel` 放在 `menu` 的项目上方，可以包含按钮。传入 `menuOpen` 可以由应用打开
