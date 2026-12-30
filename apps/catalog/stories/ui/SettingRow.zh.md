## components-settingrow

一项设置占一行：写明是什么设置、会改变什么，并在行尾放置控件。

- 连续排列的行之间会有分隔线。请直接放入 `Card`
- 需要标签的控件用函数绘制：标题成为控件的标签，说明也会一并朗读
- 空间较窄时，控件会自动移到文字下方。加上 `below` 则始终放在下方
- 像 `Switch` 这样立即生效的设置，和需要按钮保存的字段，不要放在同一页面。后者要配上 `UnsavedBar`

## components-settingrow--rows

开关、列表、按钮和仅用于显示的值。

## components-settingrow--below

加上 `below` 后，控件位于文字下方并占满整个宽度。

## components-settingrow--unsaved

`UnsavedBar`：有更改时出现，并提交它所在的表单。保存的值与字段的值恢复一致后消失。焦点会回到原来的位置。

## components-settingrow--save-failed

传入 `error` 后，提示条会显示未能保存的原因，代替原来的文字。已输入的内容会保留。
