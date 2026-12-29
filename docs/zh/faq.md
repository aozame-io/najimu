# 常见问题

## 可以在哪些框架中使用？ {#which-frameworks-can-i-use}

可以在 React 19、Preact 11、Hono 5 及更高版本中使用（[安装](./install.md)）。都不使用的页面可以用[不需要框架的小组件](./without-a-framework.md)。不支持 Vue、Svelte 和 Angular。

## 需要 Bun 吗？ {#do-i-need-bun}

不需要。Najimu 用 Bun 制作，但也可以用 npm、pnpm 或 Yarn 安装。打包工具需要能处理包所导入的 CSS。如果不能，请看[不经过打包工具的页面](./install.md#pages-without-a-bundler)。

## 为什么组件看起来像浏览器自带的按钮？ {#why-does-a-component-look-like-a-plain-button-of-the-browser}

缺少样式。使用 Hono 时，请用 `UiProvider` 包住页面。其他情况请确认打包工具能否处理包中的 CSS（[确认是否生效](./install.md#check-that-it-works)）。

## 为什么有一个包不理会我的主题或语言？ {#why-does-one-package-ignore-my-theme-or-language}

很可能是它的版本与其他包不同。这时应用中会有两个 `@najimu/core`，`UiProvider` 只能作用于其中一个。请让所有 `@najimu` 包使用相同的版本。

## 可以更改外观吗？ {#can-i-change-the-look}

可以。把颜色、圆角、间距和字体传给 `UiProvider`，浅色和深色都能设置。你自己的 CSS 不加 `!important` 也优先于组件的 CSS。请看[主题](./theming.md)，以及外观各不相同的[示例应用](./samples.md)。

## 可以在 Next.js 和服务器组件中使用吗？ {#can-i-use-it-in-nextjs-and-in-server-components}

可以。`UiProvider` 需要单独的文件，写法请看 [Next.js 和服务器组件](./install.md#nextjs-and-server-components)。

## 支持哪些浏览器？ {#which-browsers-does-it-support}

最新的 Chrome、Edge、Firefox 和 Safari。从哪个版本开始支持、旧浏览器该怎么办，请看[浏览器](./install.md#browsers)。

## 现在可以用于正式产品吗？ {#can-i-use-it-for-a-real-product-now}

在 1.0 之前，名称和属性可能随版本变化。请在 `package.json` 中写明确切的版本，并在升级之前阅读[升级](./upgrading.md)。alpha 版用于试用接下来的内容。

## 会向别处发送数据吗？ {#does-it-send-data-anywhere}

Najimu 不收集任何数据。有些组件会从你给出的地址加载内容，例如要显示的文件，或[街道地图](./street-map.md#where-the-map-comes-from)的图块。

## 许可证是什么？ {#what-may-i-do-with-it}

采用 [MIT 许可证](../../LICENSE)，也可以用于商业产品。

## 在哪里报告问题？ {#how-do-i-report-a-bug}

请[在 GitHub 上提交 issue](https://github.com/aozame-io/najimu/issues)，用英文或日文均可。请写明版本、框架和浏览器。

<!-- translated from: e7894268d230 -->
