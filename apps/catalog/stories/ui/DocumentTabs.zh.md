## components-documenttabs

列出用户打开的文件或页面的标签页，其中一个正在显示。每个都可以关闭，也可以调整顺序。切换页面中固定的视图时，请用 `Tabs`。

- 带有 `unsaved` 的标签页会显示圆点。如果关闭会丢失内容，请在 `onClose` 中询问用户
- 拖动即可移动标签页。用手指时先长按再拖动，直接滑动则是横向滚动
- 键盘：箭头选择，Shift 加箭头移动，Delete 关闭
- 不能拖动也不能使用键盘的人，可以用末尾的菜单完成同样的操作
- 有多行时，放进同一个 `DragArea`。传入 `transfer` 后，还可以移到其他窗口

## components-documenttabs--keyboard

用 Shift 加箭头移动标签页，用 Delete 关闭。关闭后，焦点移到旁边的标签页。

## components-documenttabs--many

宽度不够时可以横向滚动：滑动、滚轮，或把标签页拖到边缘都可以。

## components-documenttabs--split

同一个 `DragArea` 中的两行。标签页可以移到另一行，也可以放到其下方的内容上。

## components-documenttabs--menu

不拖动，用末尾的菜单也能完成同样的操作。

## components-documenttabs--other-windows

传入 `transfer` 后，标签页可以移到应用的其他窗口。窗口由您的应用打开。
