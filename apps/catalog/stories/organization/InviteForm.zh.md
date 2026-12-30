## components-inviteform

一次邀请多个人，并授予同一个角色。

- 每个角色都说明能做什么。`disabled` 的角色不能授予
- 请省略 `defaultRole`，或使用权限最少的角色，以免失误增加管理员
- 发送期间为 `busy`。有 `error` 时已输入的内容会保留，否则表单会清空

## components-inviteform--failure

已经选中权限最少的角色。
