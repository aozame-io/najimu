## components-orgselect

通过输入文字，从组织中查找一个人、一个部门或一个职位。

- `kind` 决定选择哪一种。人员也可以按部门、职位和邮箱地址查找
- 值是 id；职位则为职位名称本身。加上 `name` 后，表单会发送它
- 已离开的人会保持选中，输入框会说明这一点，直到用户选择其他人

## components-orgselect--gone

已经不在组织中的人。

## components-orgselect--approver

流程中的一个步骤：审批者可以是人员、部门或职位，并且可以通知多个人。
