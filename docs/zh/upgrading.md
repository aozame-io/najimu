# 升级

使用新版本时，应用需要修改什么，以及新增了什么。没有列出的版本不需要修改。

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

### 颜色变为墨色 {#the-colors-are-ink}

这一项**不报错**。没有传入 `accent` 的应用，主色从靛蓝变为墨色：浅色主题中接近黑色，深色主题中接近白色。主要按钮、链接、已选内容、开关、焦点线，以及单色的图表和地图都会随之改变。灰色略微偏暖，成功、注意、失败的颜色更沉稳。有多个系列的图表的八种颜色不变。

传入了 `accent` 的应用保留自己的主色，只有灰色和状态颜色会改变。如果应用只靠主色来表示某些内容，例如在自己的 CSS 中用 `--najimu-accent` 做标记，请检查一遍：墨色在文字旁边并不醒目。

要恢复原来的颜色，请把以前的颜色传给 `UiProvider`。如果喜欢新的灰色，只传 `accent` 就够了：

```tsx file=src/ColorsOfBefore.tsx
import { Button, UiProvider, type Tokens } from '@najimu/ui/react';

const before: Tokens = {
  accent: { light: '#5b5bd6', dark: '#8f8ff0' },
  bg: { light: '#f6f7f9', dark: '#15171b' },
  surface: { light: '#ffffff', dark: '#1c1f24' },
  surfaceHover: { light: '#f0f2f5', dark: '#2c2f35' },
  border: { light: '#e3e6ea', dark: '#3a3f48' },
  inputBorder: '#7f8691',
  text: { light: '#1d2330', dark: '#e6e8eb' },
  textMuted: { light: '#4c525b', dark: '#bbc0c8' },
  danger: { light: '#991e3b', dark: '#ff93a9' },
  success: { light: '#075d36', dark: '#7fd4a0' },
  warning: { light: '#724a00', dark: '#f2b26b' },
};

export default function ColorsOfBefore() {
  return (
    <UiProvider tokens={before}>
      <Button tone="primary">Save</Button>
    </UiProvider>
  );
}
```

### 变宽的类型 {#types-that-got-wider}

只与读取类型的代码有关，例如接受 `ColorPickerProps` 的自制组件。TypeScript 会指出这些地方。

- [新增的](#what-is-new)中列出的控件可以省略 `value` 和 `onChange`，所以在类型上两者都可能是 `undefined`。`Progress` 的 `value` 和 `max`，以及 `ProgressCircle` 和 `Meter` 的 `max` 也一样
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

### 新增的 {#what-is-new}

- `RichSelect`、`TreeSelect`、`ComboBox`、`MultiSelect`、`ListBox`、`Slider`、`RangeSlider`、`DateField`、`TimeField`、`DatePicker`、`DateRangePicker`、`MonthSelect`、`TimeSelect`、
  `SegmentedControl`、`ColorPicker`、`ColorGroup` 和 `ColorPopover` 都可以省略 `value`、`defaultValue` 和 `onChange`。加上 `name`，不保存任何状态就能在表单中使用。请看[表单](./forms.md#values)
- `Dialog`、`ConfirmDialog`、`Drawer` 和 `CommandPalette` 接受 `open` 和 `onClose`，这时不需要 `id`。`ConfirmDialog` 还有 `onCancel`
- `ToolButton` 与 `Button` 一样有 `opens` 和 `closes`
- `FormField` 的 `required` 不写文字时，会用页面的语言显示“必填”
- 没有 `value` 的 `Progress` 只表明正在进行。省略 `max` 时为 1，`ProgressCircle` 和 `Meter` 也一样
- `SegmentedControl` 有了 `disabled`
- 新增 `StageLayout`：在视频或通话旁边放置聊天等内容，并带有影院模式。见[图片和视频](./components/media.md#a-video-with-a-chat-beside-it)
- `ChatMessages` 新增 `compact`，用于视频旁边消息很多的聊天
- `MiniWindowHost` 的小窗口可以拖动边缘来改变宽度，其中的 `Video` 多了一个把它送到角落的按钮。`useMiniWindow().dock()` 的作用相同
- `SearchField` 也会调用应用的 `onKeyDown`，以前不会
- `MenuItem` 新增用于链接的 `href`、`tone="danger"` 和 `disabled`。参见[菜单](./components/overlays.md#a-list-of-actions)
- `Popover` 的内容可以写成函数，从内部关闭它
- `CommandPalette` 新增 `onSearch`，可以在服务器上查找
- 提示可以带 `id`、`title` 和 `busy`：相同 `id` 的下一条会在原处替换它。`Notice` 也新增了 `busy`
- `DataTable` 新增合计行（列的 `total`）、可展开的行（`details`）和可隐藏的列（`hideable`）。参见[数据](./components/data.md#totals-details-and-hidden-columns)
- `FormField` 用 `limit` 统计字符数，`TextArea` 用 `grows` 随文字变高。参见[表单](./forms.md#how-long-a-text-may-be)
- `ComboBox` 和 `MultiSelect` 可用 `onCreate` 添加列表中没有的内容，`MultiSelect` 还有 `max`。参见[选择](./components/choosing.md#words-that-are-not-in-the-list-yet)
- `DropZone` 有 `maxFileSize` 和 `maxFiles`，`onRefuse` 会收到原因。参见[文件](./components/text-fields.md#files)
- 新增可筛选任何列表的 `FilterBar`，以及给出建议的搜索框 `SearchBox`。参见[数据](./components/data.md#searching-and-filtering)
- 新增同时选择日期和时间的 `DateTimePicker`。日历可用 `jumps` 跳到较远的月份，用 `onMonthChange` 得知显示的月份。参见[日期](./components/dates.md#a-day-with-a-time)
- `Steps` 新增 `description`、`error` 和返回操作，`NavList` 和 `BottomNav` 的项目新增 `count`。参见[导航](./components/navigation.md#steps)
- 应用清除值后，`MonthSelect` 会变为空
- 在 Safari 中点按 `DateField`、`TimeField` 或日期选择器的某一栏时，也会选中其中的数字。以前接着输入的数字会插到原有数字之间
- 在 Safari 中，`Gallery` 和 `Carousel` 还在移动时继续操作，也会停在正确的图片上
- `@najimu/chat` 新增了视频通话的界面：`VideoCall`、`CallLobby`、`IncomingCall`，以及用于摄像头和麦克风的 `useCallMedia`。请参阅[视频通话](./components/calls.md)
- 新增软件包 `@najimu/organization`，包含管理组织的组件：成员、邀请、权限和团队。请看[组织](./components/organizations.md)
- `@najimu/organization` 有用来整理部门和人员的 `OrgEditor`，以及用来选择人员、部门或职位的输入框 `OrgSelect`。参见[组织](./components/organizations.md#departments-and-their-people)
- `@najimu/charts` 新增了监控画面用的图表：`TimeSeriesChart`、`Gauge`、`Histogram`、`StateTimeline`、`HostMap`、`ServiceMap`、`FlameGraph`、`Candlestick`、`Treemap`、`Funnel` 和 `Sankey`。请看[图表](./charts.md#numbers-that-are-watched)
- `BarChart` 可用 `stacked="share"` 堆叠 100% 的占比，用系列的 `rowColors` 说明颜色的含义。`BarChart`、`LineChart` 和 `DonutChart` 新增了按下时的 `onOpen`
- `@najimu/dashboard` 新增 `TimeRangePicker`、`RefreshButton`、`QueryField`、`LogView`、`TraceView`、`AlertList` 和 `ServiceGoal`。请看[仪表板](./components/dashboards.md#the-time-that-all-of-it-shows)
- `Dashboard` 的小部件可用 `enlargeable` 放大到整个页面，也可以写 `description`。`DataGrid` 新增 `onSort` 和 `onAdd`，`Board` 的列新增 `actions` 和 `footer`，`Schedule` 的日程新增 `place`
- `@najimu/icons` 新增了手、挂断电话、关闭摄像头和共享屏幕的图标
- 把 CSS 放在页面自身里时，可以只读取所用图表的样式，例如 `@najimu/charts/styles/barChart.css`。请看[图表](./charts.md#only-the-styles-of-some-charts)
- 在 `StateTimeline`、`Treemap` 和 `Sankey` 中，按 Esc 也会收起数字
- 在系统的高对比度模式下，`Select` 的箭头不再消失
- 快速连续按下时，图片库和轮播不再停在中途
- 把含有很长代码的页面保存为图片时，页面不再卡住
- 应用把打开着的 `Dialog`、`ConfirmDialog`、`Drawer`、`FilePreview` 等从页面上移除时，焦点也会回到打开之前的位置。在 `onCancel` 中移除也一样
- 新增 `useDevice`：无论窗口多宽，都能知道页面是在手机、平板还是电脑上，以及它的系统。`deviceOf` 可以在没有框架时和服务器上使用。参见[手机和平板](./phones.md#a-phone-a-tablet-or-a-computer)
- 新增 `Sidebar`，为应用的页面列表加上名称、搜索和底部内容。`NavList` 增加了小标题（`section`）、文件夹、`collapsible`、`mark` 和 `actions`。参见[导航](./components/navigation.md#a-sidebar)
- `AppLayout` 加上 `remember` 后会记住两侧的宽度和是否打开，应用无需自己编写保存的代码。还增加了 `navOpen` 和 `onNavOpenChange`；`navNarrow="side"` 让页面列表在电脑的窄窗口中仍留在侧边。参见[布局](./components/layout.md#a-side-panel-at-the-end)
- 按下 `AppLayout` 两侧的边缘时，页面不再滚动

## 0.1.4 {#new-in-014}

不需要改写。只有一处外观不同：只有一种颜色的图表和地图会使用主题的 `accent`。在系列上写 `color: 1` 就会恢复原来的颜色。

新增内容：

- `UiProvider` 的 `tokens` 增加了 `headingSize`、`fontWeight`、`fontWeightBold`、`space`、`shadow`、`shadowSmall` 和 `chartColors`。请看[主题](./theming.md)
- `BarChart` 可以用 `rowColor` 为单根柱子指定颜色，`BarList` 接受 `null` 和 `note`，`ScatterChart` 有了按下时调用的 `onOpen`。请看[图表](./charts.md)
- `EventTimeline` 把不重叠的 `periods` 放在同一列

<!-- translated from: 37f491e18e16 -->
