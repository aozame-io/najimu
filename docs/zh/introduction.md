# 什么是 Najimu

Najimu 是一套无障碍组件，用于以 React、Preact 和 hono/jsx 编写的网页应用。除了按钮、表单、对话框和表格，还有图表、地图、聊天、通话、视频和文件查看器。只需添加你用到的包。

名称来自日语的“馴染む”（najimu），意思是融入、合得来。组件的颜色、字体和语言都可以配合你的应用。

## 工作方式 {#how-it-works}

- **一份源代码，三个框架。** `@najimu/ui/react`、`@najimu/ui/preact` 和 `@najimu/ui/hono` 的组件、属性和外观都相同，学会一个就会用另外两个
- **按用途分包。** 每个应用都需要的组件在 `@najimu/ui` 中。图表、地图、聊天等是[单独的包](./install.md#packages)，不用它们的应用不会带上它们
- **不用导入 CSS。** 打包工具只取用你用到的组件的样式。在服务器上，`UiProvider` 会把样式写进页面
- **优先使用浏览器自身的功能。** 对话框、弹出框和折叠区都是浏览器自带的，其中一些在页面的 JavaScript 加载之前就能使用

## 什么时候更适合用别的 {#when-something-else-is-a-better-fit}

- 你想要完全没有样式的组件，自己绘制一切。Najimu 有自己的外观，可以[更改](./theming.md)，但不能去掉
- 你使用 Vue、Svelte 或 Angular。那里只能使用[不需要框架的小组件](./without-a-framework.md)
- 你要支持 2025 年以前的浏览器。请看[浏览器](./install.md#browsers)
- 你现在就需要稳定的 API。在 1.0 之前，名称和属性仍可能随版本变化。需要改写的地方请看[升级](./upgrading.md)

## Najimu 与 Soroe {#najimu-and-soroe}

Najimu 源自为组件目录 [Soroe](https://aozame-io.github.io/soroe/) 的界面制作的组件。两者可以各自单独使用。

## 接下来 {#next}

1. 在应用中[安装](./install.md)
2. 浏览[组件](./components/index.md)，或打开[示例应用](./samples.md)
3. 让 [AI 助手](./ai.md)用它制作界面

<!-- translated from: 5240dbf9d2a9 -->
