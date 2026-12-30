## components-permissiontable

每个角色能做什么：每个权限一行，每个角色一列。

- `needs` 把权限联系起来。允许编辑会同时允许查看，取消查看会同时取消编辑
- `fixed` 的角色不能更改，例如可以做任何操作的所有者
- 它只负责显示和更改。无论页面显示什么，服务器都必须检查每个请求

## components-permissiontable--read-only

用标记代替复选框，供只能查看、不能更改的人使用。
