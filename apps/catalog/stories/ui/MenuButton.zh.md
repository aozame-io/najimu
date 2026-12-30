## components-menubutton

点击后打开操作列表的按钮。打开、关闭和键盘操作都由这个组件负责。

- 选择项目后关闭。带有 `checked` 的项目会保持打开，以便继续选择
- 用方向键、Home、End 和首字母移动，用 Escape 或点击外部关闭
- 只显示图标时，也要在 `label` 中写名称
- `ContextMenu` 在请求上下文菜单的位置（例如右键点击处）打开同样的列表

## components-menubutton--right-click

右键点击、长按、Shift+F10 或菜单键打开同样的操作。不是每个人都会去那里找，所以也要在看得见的地方放一个 `Menu`。
