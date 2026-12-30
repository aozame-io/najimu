## components-filebutton

打开文件选择窗口的 `Button`。

- `onFiles` 得到符合 `accept` 的文件，其余的交给 `onRefuse`：请用 `Notice` 告知
- 务必在服务器上再检查一次。类型只由文件名决定
- 外观与 `Button` 相同，也可以使用 `emphasis`、`size` 和 `busy`
- 加上 `directory` 后可以选择整个文件夹。原来的位置见每个文件的 `webkitRelativePath`
- `pickFiles` 可以从菜单的项目或快捷键打开同样的窗口
- 在表单中提交文件时使用 `FileField`，需要拖放文件时使用 `DropZone`

## components-filebutton--from-a-menu

`pickFiles` 可以从任何可以按的东西打开同样的窗口。
