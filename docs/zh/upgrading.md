# 升级

使用新版本时，应用需要修改什么。没有列出的版本不需要修改。每个版本新增的内容请看[新增内容](./whats-new.md)。

## 0.2.0 {#new-in-020}

这个版本目前是 alpha 版，用 `bun add @najimu/ui@alpha` 安装。不加 `@alpha` 时，安装的仍是 0.1.4。请给应用使用的每个 `@najimu` 软件包都加上 `@alpha`，让它们的版本一致。

这个版本让 props 更安全，并让表单的每个控件都使用与 HTML 相同的名称。需要修改的地方大多会由 TypeScript 指出。它指不出的，标有**不报错**。

### 需要改写的 props {#props-to-rewrite}

| 之前                                                                                                     | 之后                                                                 | 原因                                         |
| -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------- |
| `<SegmentedControl selected={x} onSelect={f}>`                                                           | `<SegmentedControl value={x} onChange={f}>`                          | 表单发送的内容使用 HTML 的名称               |
| `<ListBox selected={x} onSelect={f}>`                                                                    | `<ListBox value={x} onChange={f}>`                                   | 同上                                         |
| `<Switch onChange={(e) => f(e.currentTarget.checked)}>`                                                  | `<Switch onChange={f}>`                                              | 与 `Choice` 一样得到 `true` 或 `false`       |
| `<TimeSelect onChange={(e) => f(e.currentTarget.value)}>`                                                | `<TimeSelect onChange={f}>`                                          | 与 `TimeField` 一样得到时间或 `undefined`    |
| `<TimeSelect ref={r}>`                                                                                   | 传入 `id`                                                            | 它自己保存值并响应重置，不再只是浏览器的列表 |
| `<TextField type="checkbox">`、`radio`、`range`、`color`、`submit`、`button`、`reset`、`image`、`hidden` | `Choice`、`Slider`、`ColorPicker`、`Button`；`hidden` 请用 `<input>` | 它们只有文本框的外观，没有用处               |

### 不能再写的 props {#props-that-can-no-longer-be-written}

即使绕过类型传入，例如把数据用 `{...settings}` 展开，也不起作用。

| 之前                                                                                              | 之后                                                                   | 原因                                                             |
| ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `dangerouslySetInnerHTML`、`innerHTML`、`outerHTML`、`srcDoc`                                     | 写 `children`。用户的文字用 `Markdown`，HTML 页面用 `<Frame html={…}>` | 文字里的脚本会以你的应用的身份运行                               |
| `href="javascript:…"`，`action` 和 `formAction` 也一样                                            | `Button` 的 `onClick`                                                  | 同上。这样的链接现在没有地址                                     |
| `onclick="…"`，写成字符串的处理函数                                                               | `onClick={f}`                                                          | 同上                                                             |
| 对 `html` 或自己的页面写 `<Frame sandbox={['allow-scripts', 'allow-same-origin']}>`（**不报错**） | 信任的页面用 `sandbox={false}`，否则不写 `allow-same-origin`           | 两项都有时，页面可以去掉 sandbox。现在会去掉 `allow-same-origin` |

### 变宽的类型 {#types-that-got-wider}

只与读取类型的代码有关，例如接受 `ColorPickerProps` 的自制组件。TypeScript 会指出这些地方。

- [新增内容](./whats-new.md#forms-and-fields)中列出的控件可以省略 `value` 和 `onChange`，所以在类型上两者都可能是 `undefined`。`Progress` 的 `value` 和 `max`，以及 `ProgressCircle` 和 `Meter` 的 `max` 也一样
- `Image`、`Gallery`、`Video`、`Frame`、`AspectRatio` 和小窗口的 `ratio` 可以是数字，也可以是 `'16 / 9'` 这样的文字

### 行为有变化的 {#what-behaves-in-another-way}

这些都**不报错**。

- `AppLayout` 侧边的页面列表不用任何设置就能收起：菜单按钮在宽窗口中也会出现。只传入 `nav` 的 `AppLayout` 会为按钮多出一条栏。写 `navCollapsible={false}` 可恢复原样。没有脚本的页面外观不变
- `AppLayout` 侧边的页面列表在内容滚动时留在窗口中，并单独滚动
- 有 `navResizable` 时，边缘也能关闭页面列表：按 Home 会变为 0，而不是 180px。收成图标（`rail`）时也有边缘。写 `navCollapsible={false}` 则与以前相同
- 没有正在进行的事时，即使写了 `busy={false}`，`ConfirmDialog` 也会在按下按钮时关闭。请在 `onConfirm` 中、开始等待之前把 `busy` 设为 `true`。以前只要写了 `busy` 就会保持打开
- 带有 `required` 的 `RichSelect` 和 `TreeSelect` 在没有选择时会阻止表单发送，与其他控件相同
- 没有 `name` 的 `SegmentedControl` 不会被发送。以前会用一个没人起过的名称发送
- 应用不保存值的控件，在重置表单时会恢复初始值
- `MiniWindow` 只用浏览器的 CSS 跟随它的位置，Chrome 125、Firefox 147 和 Safari 26 起支持
- 按下 `TreeSelect` 中某一行的箭头，只会展开或收起该行。以前还会选中该行

## 0.1.4 {#new-in-014}

不需要改写。只有一处外观不同：只有一种颜色的图表和地图会使用主题的 `accent`。在系列上写 `color: 1` 就会恢复原来的颜色。

<!-- translated from: 4470cc81572b -->
