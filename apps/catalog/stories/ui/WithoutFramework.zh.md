## components-without-a-framework

`@najimu/ui/dom` 以返回元素的函数提供小组件。外观与同名的组件一致，不需要框架。

- 先传入 props，再传入内容：`button({ tone: 'primary' }, 'Save')`
- 函数只绘制一次。内容改变时，修改元素或替换它
- 在 React、Preact 或 hono/jsx 的应用中，请使用组件

## components-without-a-framework--any-color

使用 `format: 'css'` 时，接受 CSS 的所有颜色，并保留输入的原文。

## components-without-a-framework--narrow-color

空间不足时，颜色的文字输入框会先变短，然后才换行。

## components-without-a-framework--settings

一个设置表格。分区行是下面这些行的名称，宽度不够时单元格上下排列。
