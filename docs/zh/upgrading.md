# 升级

使用新版本时，应用需要修改什么。没有列出的版本不需要修改。每个版本新增的内容请看[新增内容](./whats-new.md)。

## 0.3.0 {#new-in-030}

请把应用使用的所有 `@najimu` 软件包一起升级到 0.3.0，让它们的版本一致。

这个版本让值的形式和事件的名称在所有组件中保持一致。在 TypeScript 应用中，需要修改的地方都会由 TypeScript 指出；在 JavaScript 应用中，请搜索“之前”一列中的名称。

| 之前                                                    | 之后                                                                                     | 原因                                                                                    |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `<ComboBox value={person} onChange={setPerson}>`        | `<ComboBox value={person?.id} onChange={(id, person) => setPerson(person)}>`             | 所有用于选择的组件现在都保存 id，与 `Select`、`RichSelect` 一样。项目作为第二个参数传入 |
| `<MultiSelect value={tags} onChange={setTags}>`         | `<MultiSelect value={tags.map(({ id }) => id)} onChange={(ids, tags) => setTags(tags)}>` | 所有用于选择的组件现在都保存 id，与 `Select`、`RichSelect` 一样。项目作为第二个参数传入 |
| `<ComboBox onSearch={find} value={person}>`             | `<ComboBox onSearch={find} value={person?.id} chosenItem={person}>`                      | `items` 中可能没有所选的内容。不传时，在找到该项目之前输入框显示 id                     |
| `<ListBox value={['list']} onChange={([id]) => f(id)}>` | `<ListBox value="list" onChange={f}>`                                                    | 选一个就是一个 id。使用 `multiple` 时仍为数组                                           |
| `<Tabs selected={x} onSelect={f}>`                      | `<Tabs value={x} onChange={f}>`                                                          | 它保存并改变一个值，与 `SegmentedControl` 一样                                          |
| `<TabPanel selected={x}>`                               | `<TabPanel value={x}>`                                                                   | 同上                                                                                    |
| `<DocumentTabs selected={x} onSelect={f}>`              | `<DocumentTabs value={x} onChange={f}>`                                                  | 同上                                                                                    |
| `Disclosure`、`Menu`、`Popover` 的 `onToggle={f}`       | `onOpenChange={f}`                                                                       | 打开和关闭时都会调用，与 `onAsideOpenChange` 的说法一致                                 |
| `CommandPalette` 的 `{ id, title, onRun: f }`           | `{ id, title, onClick: f }`                                                              | 它是按钮，所以用按钮的名称                                                              |
| `toast(text, { action: { label, onPress: f } })`        | `{ label, onClick: f }`                                                                  | 它是按钮，所以用按钮的名称                                                              |
| `SwipeActions` 的 `{ label, onPress: f }`               | `{ label, onClick: f }`                                                                  | 它是按钮，所以用按钮的名称                                                              |
| `<CommentOffer onPress={f}>`                            | `<CommentOffer onClick={f}>`                                                             | 它是按钮，所以用按钮的名称                                                              |

没有改变的是：`TextField`、`Select` 等直接使用浏览器输入框的组件，`onChange` 仍然传入事件，因此可以直接配合 React Hook Form 的 `register`。`Tree`、`DataTable`、`FileBrowser` 等列表仍使用 `selected` 和 `onSelect`。

## 0.2.1 {#new-in-021}

需要改写的地方有两处，TypeScript 都会指出：

- `TimeSelect` 的 `onFocus` 和 `onBlur` 收到的事件只有 `target` 和 `relatedTarget`。读取 `e.currentTarget` 的地方请改为 `e.target`
- 如果使用自己准备的文字，请把 `redo` 从 `@najimu/devtools` 的文字移到 `@najimu/ui` 的文字中，与 `undo` 放在一起

有一处行为不同，而且**不会报错**：超过 200 行的 `DataTable` 只把看得见的部分附近的行放在页面上。详见[行数很多的表格](./components/data.md#long-tables)。

- 查找靠下的行的测试会找不到该行。请在测试中给表格传 `wholeUpTo={Infinity}`，或滚动到该行，或先筛选
- 浏览器的查找找不到不在页面上的行。如果用户会用到查找，请给列加上 `filter`，或调高 `wholeUpTo`
- 统计 `<tr>` 数量或按序号取行的代码会得到不同的结果。行的位置可以从 `aria-rowindex` 得知（表头为 1）
- 打印时仍与以前一样输出全部行

还有两处较小的变化，同样**不会报错**：

- 用函数传给 `Popover` 的内容，在第一次打开之前不在页面上。在测试中请先按下它的按钮
- 点击页面中的 `<iframe>` 时，`Popover` 以及 `DatePicker` 等会打开面板的栏会关闭

## 0.2.0 {#new-in-020}

请把应用使用的所有 `@najimu` 软件包一起升级到 0.2.0，让它们的版本一致。如果正在使用 0.2.0 的 alpha 版，请去掉 `@alpha` 重新安装：`@alpha` 安装的是还在制作中的下一个版本。从 0.2.0-alpha.9 升级时，没有需要改写的地方。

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
| `href="javascript:…"`，`action`、`formAction` 和 `Frame` 的 `src` 也一样                          | `Button` 的 `onClick`                                                  | 同上。这样的链接现在没有地址                                     |
| `onclick="…"`，写成字符串的处理函数                                                               | `onClick={f}`                                                          | 同上                                                             |
| 对 `html` 或自己的页面写 `<Frame sandbox={['allow-scripts', 'allow-same-origin']}>`（**不报错**） | 信任的页面用 `sandbox={false}`，否则不写 `allow-same-origin`           | 两项都有时，页面可以去掉 sandbox。现在会去掉 `allow-same-origin` |

### 颜色变为墨色 {#the-colors-are-ink}

这一项**不报错**。没有传入 `accent` 的应用，主色从靛蓝变为墨色：浅色主题中接近黑色，深色主题中接近白色。主要按钮、链接、已选内容、开关、焦点线，以及单色的图表和地图都会随之改变。灰色也略有变化，成功、注意、失败的颜色更沉稳。有多个系列的图表的八种颜色不变。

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
      <Button emphasis="strong">Save</Button>
    </UiProvider>
  );
}
```

### 按钮的强弱用 `emphasis` 表示 {#buttons-say-how-strong-they-are}

以前由 `tone` 和 `quiet` 两个 prop 决定外观，现在分开了：`emphasis` 表示按钮有多醒目，`tone` 只表示含义。TypeScript 会指出需要修改的地方，只有第三行**不报错**。

| 以前                             | 现在                                                   | 原因                                             |
| -------------------------------- | ------------------------------------------------------ | ------------------------------------------------ |
| `<Button tone="primary">`        | `<Button emphasis="strong">`                           | 实心墨色，用于最希望用户按下的按钮               |
| `<Button quiet>`                 | `<Button emphasis="quiet">`                            | 指针移上去之前没有底框                           |
| `<Button tone="danger">`         | 保持不变；最终执行删除的按钮再加上 `emphasis="strong"` | 只写 `danger` 时，从实心红色变为红色的边框和文字 |
| `ButtonTone`                     | `ButtonEmphasis`                                       | prop 的类型名                                    |
| `<Notice tone="info">`           | `<Notice tone="neutral">`                              | 与 `Badge` 的名称一致                            |
| `<ConfirmDialog tone="primary">` | `<ConfirmDialog tone="neutral">`                       | 同上                                             |
| `<KeyButton tone="accent">`      | `<KeyButton emphasis="strong">`                        | 结束输入的键                                     |
| `<KeyButton tone="strong">`      | `<KeyButton emphasis="quiet">`                         | 执行操作的键，例如删除                           |

其他按钮也要同样修改：`ButtonLink`、`IconButton`、`CopyButton`、`LocationButton`、`@najimu/ui/dom` 的 `button`，以及 `ToggleButton` 的 `quiet`。轻提示（toast）与 `Notice` 一样，把 `info` 改为 `neutral`；`SwipeActions` 的操作把 `primary` 改为 `neutral`。

大部分可以用 [scripts/rewriteLooks.ts](https://github.com/aozame-io/najimu/blob/main/scripts/rewriteLooks.ts) 改写。把这一个文件保存到应用中，用 Bun 运行。它不会改写按键的部分：

```bash
bun rewriteLooks.ts src          # says what it would do
bun rewriteLooks.ts src --write  # writes it
```

之后会列出需要由人来决定的行，例如每一处 `tone="danger"`。

### 文字变大，页面列表通到顶部 {#larger-text-and-pages-up-to-the-top}

这一项也**不报错**。

- **文字和控件变大了**：正文从 14px 变为 16px，小字从 12px 变为 14px，按钮和输入框的高度从 28px 变为 36px。原本高度刚好的行可能需要更多空间。可以像下面这样用 `tokens` 恢复原来的大小
- **底色变为浅灰色**，卡片不再有边框，直接以面的形式放在底色上。已选内容的底下是淡墨，实心的墨色只留给最希望用户按下的按钮
- **`AppLayout` 的页面列表一直通到窗口顶部**，顶部栏只在内容的上方。`title` 显示在页面列表的上方。放入带有 `title` 的 `Sidebar` 时，那里显示 `Sidebar` 的标题，`AppLayout` 的 `title` 留在顶部栏。没有恢复原来排列的 prop：传给 `nav` 和 `title` 的内容可以照常使用
- **带有页面列表的 `AppLayout` 的 `title` 在 HTML 中有两个**：一个在页面列表的上方，一个在顶部栏里，不需要的那个由 CSS 隐藏。像 `getByText('Shop').first()` 这样取第一个的测试，可能会取到隐藏的那个。在 Playwright 中，请用 `getByText('Shop').filter({ visible: true })` 取可见的那个
- **不加 `navResizable` 也可以拖动页面列表的边缘**。传入 `navResizable={false}` 则固定不动
- **在电脑上，窗口变窄时页面列表也留在侧边**，只有窄于 480px 时才收进按钮。传入 `navNarrow="drawer"` 则与以前相同
- **`Badge` 和 `Tag` 的 `accent`** 不再填充，而是文字周围的墨色细线
- **带有 `collapsible` 的 `NavList` 的箭头**从名称后面移到了前面

```tsx file=src/SizesOfBefore.tsx
import { Button, UiProvider } from '@najimu/ui/react';

export default function SizesOfBefore() {
  return (
    <UiProvider tokens={{ fontSize: 14, controlHeight: 28 }}>
      <Button emphasis="strong">Save</Button>
    </UiProvider>
  );
}
```

### 变宽的类型 {#types-that-got-wider}

只与读取类型的代码有关，例如接受 `ColorPickerProps` 的自制组件。TypeScript 会指出这些地方。

- [新增内容](./whats-new.md#forms-and-fields)中列出的控件可以省略 `value` 和 `onChange`，所以在类型上两者都可能是 `undefined`。`Progress` 的 `value` 和 `max`，以及 `ProgressCircle` 和 `Meter` 的 `max` 也一样
- `Image`、`Gallery`、`Video`、`Frame`、`AspectRatio` 和小窗口的 `ratio` 可以是数字，也可以是 `'16 / 9'` 这样的文字

### 行为有变化的 {#what-behaves-in-another-way}

这些都**不报错**。

- `AppLayout` 侧边的页面列表不用任何设置就能收起：菜单按钮在宽窗口中也会出现。只传入 `nav` 的 `AppLayout` 会为按钮多出一条栏。写 `navCollapsible={false}` 可恢复原样。没有脚本的页面外观不变
- `AppLayout` 侧边的页面列表在内容滚动时留在窗口中，并单独滚动
- 同时有 `nav` 和 `aside` 的 `AppLayout`，把 `aside` 放进 `Drawer` 的界限从 760px 变成 1056px，打开页面时它是关闭的。只有其中一个时没有变化
- 有 `navResizable` 时，边缘也能关闭页面列表：按 Home 会变为 0，而不是 180px。收成图标（`rail`）时也有边缘。写 `navCollapsible={false}` 则与以前相同
- 没有正在进行的事时，即使写了 `busy={false}`，`ConfirmDialog` 也会在按下按钮时关闭。请在 `onConfirm` 中、开始等待之前把 `busy` 设为 `true`。以前只要写了 `busy` 就会保持打开
- 带有 `required` 的 `RichSelect` 和 `TreeSelect` 在没有选择时会阻止表单发送，与其他控件相同
- 没有 `name` 的 `SegmentedControl` 不会被发送。以前会用一个没人起过的名称发送
- 应用不保存值的控件，在重置表单时会恢复初始值
- `MiniWindow` 只用浏览器的 CSS 跟随它的位置，Chrome 125、Firefox 147 和 Safari 26 起支持
- 按下 `TreeSelect` 中某一行的箭头，只会展开或收起该行。以前还会选中该行
- 使用 `UiProvider` 的页面会停在顶部和底部，不再回弹，手机上下拉重新加载也会失效。加上[一行 CSS](./theming.md#the-top-and-the-bottom-of-the-page) 即可恢复两者
- 使用 React 18、Preact 10、Hono 4 或更旧版本的应用会报错并停止：Hono 在构建时停止，React 和 Preact 在启动时停止。这些版本本来就不受支持，但 Bun 会不加提示地安装，部分组件也能运行。支持的版本见[安装](./install.md)

## 0.1.4 {#new-in-014}

不需要改写。只有一处外观不同：只有一种颜色的图表和地图会使用主题的 `accent`。在系列上写 `color: 1` 就会恢复原来的颜色。

<!-- translated from: 481b873200b8 -->
