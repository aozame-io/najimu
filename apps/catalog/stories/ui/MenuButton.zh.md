## components-menubutton

点击后打开操作列表的按钮。打开、关闭和键盘操作都由这个组件负责。

- 选择项目后关闭。带有 `checked` 的项目会保持打开，以便继续选择
- 用方向键、Home、End 和首字母移动，用 Escape 或点击外部关闭
- 只显示图标时，也要在 `label` 中写名称
- `SubMenu` 是在旁边打开更多项目的项目。大多数情况下一层就够
- `ContextMenu` 在请求上下文菜单的位置（例如右键点击处）打开同样的列表

## components-menubutton--nested

右方向键进入，左方向键或 Escape 返回。在手机上，项目在下方打开。

## components-menubutton--with-header

可以在各项上方显示说明。像排序方式这样只选一项的，选择后菜单会关闭。

## components-menubutton--right-click

右键点击、长按、Shift+F10 或菜单键打开同样的操作。不是每个人都会去那里找，所以也要在看得见的地方放一个 `Menu`。
