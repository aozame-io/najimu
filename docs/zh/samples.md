# 示例应用 {#sample-apps}

用 Najimu 制作的七个小应用，每个外观都不同。打开[示例应用列表](https://aozame-io.github.io/najimu/apps/?lang=zh)，在电脑或手机上都可以操作。
其中的名称、数字和地点都是虚构的，你的操作不会发送到任何地方。

| 应用                                                                              | 使用     | 主题                     | 可以尝试                                         |
| --------------------------------------------------------------------------------- | -------- | ------------------------ | ------------------------------------------------ |
| [在咖啡馆点单](https://aozame-io.github.io/najimu/apps/cafe/?lang=zh)             | React    | 拿铁：暖色和圆角         | 从底部弹出的详情、侧边的订单、表单               |
| [监控工厂](https://aozame-io.github.io/najimu/apps/monitor/?lang=zh)              | React    | 控制台：紧凑和直角       | 数字、图表、表格、警报                           |
| [监控网店](https://aozame-io.github.io/najimu/apps/watch/?lang=zh)                | React    | 石板：沉稳的蓝灰色       | 可以调整的仪表盘、时间段的选择、日志、追踪、警报 |
| [计划旅行](https://aozame-io.github.io/najimu/apps/trip/?lang=zh)                 | Preact   | 海：明亮的颜色和双色图标 | 手机上位于底部的页面、可排序的行李、预算         |
| [夜里听音乐](https://aozame-io.github.io/najimu/apps/radio/?lang=zh)              | Preact   | 霓虹：夜晚的颜色         | 固定在底部的播放器、封面、睡眠定时               |
| [儿童问答](https://aozame-io.github.io/najimu/apps/quiz/?lang=zh)                 | React    | 波普：大而粗的字         | 一次一题、大的选项                               |
| [图书馆活动](https://aozame-io.github.io/najimu/apps/library/zh/paper-light.html) | hono/jsx | 纸：衬线字和细线         | 不用 JavaScript 的对话框和表单                   |

代码在 [`apps/samples/`](../../apps/samples)。React 应用和 Preact 应用的区别只在于导入的内容（`@najimu/ui/react` 或 `@najimu/ui/preact`）和 hook，
组件是相同的。hono/jsx 的应用只有 HTML 和 CSS：更改外观时，链接会打开用另一种外观预先绘制的页面。

## 更改外观 {#change-the-look}

点按每个应用顶部的“更改外观”会打开设置面板，可以选择七个主题、浅色和深色、主色、圆角、按钮高度、字号、间距、图标和语言。
应用会立即变化。所选内容保存在页面地址里，可以直接发给别人，例如[使用电台主题的咖啡馆](https://aozame-io.github.io/najimu/apps/cafe/?look=neon&radius=4&lang=zh)。

## 在自己的应用中使用 {#use-a-look-in-your-app}

面板下方会显示当前外观的代码，可以复制。它是传给 `UiProvider` 的 `tokens`，包括颜色、圆角、间距、阴影、字体、字号、控件高度和图标。

这些主题都没有针对组件编写 CSS。各个 token 的说明见[主题](./theming.md)。

<!-- translated from: da9c8faf284b -->
