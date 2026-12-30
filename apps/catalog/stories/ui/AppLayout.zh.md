## components-applayout

应用的外框。在 `UiProvider` 中放一个，就有了背景、文字、顶部的栏和侧边的页面列表，不写 CSS 也能开始。

- 窗口较窄时（760px 以下），页面列表放进用按钮打开的 `Drawer`。通过链接跳转后它会关闭
- 内容放在 `<main>` 中。第一次按 Tab 键时，会出现跳到那里的链接
- `width` 是内容宽度的上限。像登录这样只有一个小内容时，用 `width="s"` 和 `center`
- 不写 `title`、`actions` 和 `nav` 时，不显示栏
- `aside` 是内容旁边、末端一侧的第二个侧边：详情、设置、聊天等。栏里的按钮可以关闭和打开它，`asideLabel` 是它的名称。窄窗口中，它放进由同一个按钮打开的 `Drawer`。同时有 `nav` 时，1056px 以下都是这样，让竖着拿的平板也有地方放内容
- 面向手机有两项：把放主要页面的 `BottomNav` 传给 `tabs`，它只在窄窗口的底部显示；传入 `back`，栏的开头会多一个回到上一级的链接

## components-applayout--aside-narrow

手机的宽度。`aside` 放进由同一个按钮打开的 `Drawer`。

## components-applayout--aside-resizable

加上 `asideResizable` 后，可以拖动边缘，在 240px 到 640px 之间改变宽度。用键盘时：按 Tab 移到边缘，再按方向键、Home 或 End。
`onAsideWidthChange` 会告知宽度，可以保存下来供下次访问使用。

## components-applayout--back

位于另一个页面之下的页面。栏开头的链接回到上一级。

## components-applayout--folded

用 `navCollapsible="rail"` 时，菜单按钮不会隐藏页面列表，而是把它收成一列只有图标的窄栏。标题仍是图标的名称和提示，所以请给每一项加上 `icon`。
加上 `navResizable` 后，可以像 `aside` 一样拖动页面列表的边缘，在 180px 到 480px 之间改变宽度。

## components-applayout--narrow

手机的宽度。页面列表收在按钮里。

## components-applayout--nav-collapsible

菜单按钮在宽窗口中也会出现，可以把页面列表收起来。`navCollapsible={false}` 会去掉这个按钮。加上 `remember`，浏览器会记住两侧的状态。

## components-applayout--tabs

手机应用的样子：主要页面排在底部的栏里，页面滚动时它留在原处。宽窗口不显示它。

## components-applayout--with-aside

`aside` 显示在内容旁边的末端一侧。栏末端的按钮可以关闭和重新打开它，关闭期间空出的位置归内容使用。
滚动内容时，它会留在窗口中。

## components-applayout--whole-app

一个有两个页面的小型应用。它把页面跳转（`navigate`）、表格中的菜单、对话框中的表单和轻提示组合在一起，没有写任何 CSS。
键盘和指针的操作由 `e2e/app.spec.ts` 在真实的浏览器中验证。
