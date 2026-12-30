## components-installsteps

把网页应用添加到主屏幕或程序坞的步骤，用于浏览器只在菜单里提供这个操作的情况。

- iPhone 和 iPad 上的任何浏览器用 `ios`，Mac 上的 Safari 用 `mac`。这两种菜单都不能由页面打开
- 在消息应用等其他应用里打开的页面，通常无法安装：`browser` 说明如何在浏览器中重新打开
- Chrome 和 Edge 在应用调用时会自己询问用户，那里只要一个 `Button`
- 菜单的名称与设备上显示的一致，语言跟随 `UiProvider`
- 放进由按钮打开的 `Dialog`。指南里有和提示搭配的例子

## components-installsteps--inside-another-app

页面在其他应用里打开时的步骤。菜单里的名称因应用而异。
