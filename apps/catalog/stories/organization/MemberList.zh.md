## components-memberlist

组织中的人，附有各自的角色和其他操作的菜单。

- 它由行组成，不是表格：在手机上，角色和菜单会移到名字下方
- `keepOne` 指定必须始终有人担任的角色。最后一个所有者会保留它，该行会说明原因
- `search` 在列表中查找成员。有数千人时，用 `onSearch` 和 `onLoadMore` 交给服务器

## components-memberlist--read-only

不传入 `onRole` 和 `actions`，供只能查看的人使用。
