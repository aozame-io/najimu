## components-orgeditor

用来整理组织的部门和其中的人员。

- 可以添加、重命名、移动和删除部门。被删除部门中的内容会移到上一级
- 可以为人员设置部门和职位。组件不会创建新人员，请把这个操作放在 `unitActions` 中
- 数据是两个简单的列表。`onChange` 会得到两者以及更改的内容，这样可以只保存更改的部分

## components-orgeditor--moving

人员离开部门时，所在的行会连同按钮一起消失，焦点会留在原来的部门上。

## components-orgeditor--own-actions

`memberActions` 和 `unitActions` 用来放置由应用自己完成的操作。

## components-orgeditor--read-only

用于只能查看的人。

## components-orgeditor--empty

创建第一个部门之前。
