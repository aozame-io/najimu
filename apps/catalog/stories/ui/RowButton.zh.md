## components-rowbutton

整行都可以按的行，与所在位置同宽。

- `current` 是当前显示的项，`pressed` 是保持开启的项。屏幕阅读器都会读出
- 较长的标题会换行。加上 `truncate` 后以省略号结尾
- `actions` 是行末尾的独立按钮
- `onPointerDown` 等 `<button>` 的属性会传给其中的按钮
- 数量多时放在 `List` 中。通往页面的行请使用 `NavList`

## components-rowbutton--in-a-list

带第二行，末尾有独立的按钮。按一行即可转到那里。

## components-rowbutton--truncated

较长的标题以省略号结尾，完整内容在工具提示中。

## components-rowbutton--pressed

每一项在再按一次之前都保持开启。

## components-rowbutton--small

用于较窄的面板。用手指操作时，行比用鼠标时更高。
