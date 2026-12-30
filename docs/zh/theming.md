# 主题

Najimu 的每种颜色、尺寸和字体都是以 `--najimu-` 开头的 CSS 变量。修改变量，所有组件都会随之改变。

在[示例应用](./samples.md)中，可以在完整的应用上尝试七种外观，并复制自己调好的外观的代码。

## 浅色和深色 {#light-and-dark}

默认是浅色主题。要更改时，给 `UiProvider` 传入 `dark`，或传入 `system` 以跟随设备的设置。打印到纸上时始终是浅色。在其内部的任何地方都可以用 `useUi` 更改，
并在 `onChange` 中保存选择：

```tsx file=src/ThemedApp.tsx
import { SegmentedControl, UiProvider, useUi, type Theme } from '@najimu/ui/react';

const THEMES: { id: Theme; title: string }[] = [
  { id: 'light', title: 'Light' },
  { id: 'dark', title: 'Dark' },
  { id: 'system', title: 'System' },
];
const saved = THEMES.find(({ id }) => id === localStorage.getItem('theme'))?.id ?? 'system';

function ThemeSwitch() {
  const { theme, setTheme } = useUi();
  return <SegmentedControl label="Theme" items={THEMES} value={theme} onChange={setTheme} />;
}

export function ThemedApp() {
  return (
    <UiProvider theme={saved} onChange={({ theme }) => localStorage.setItem('theme', theme)}>
      <ThemeSwitch />
    </UiProvider>
  );
}
```

更改主题不会重新绘制组件，只有 CSS 变量会变化。

### 在服务器上绘制的页面 {#pages-drawn-on-a-server}

请把主题也写在 `<html>` 元素上。这样在 JavaScript 运行之前，首次绘制就是正确的：

```tsx nocheck
<html lang="en" data-najimu-theme={theme}>
  <body>
    <UiProvider theme={theme}>{children}</UiProvider>
  </body>
</html>
```

如果用户可以选择主题，服务器需要知道他们的选择。例如在 `onChange` 中把它保存到 cookie。使用 `system` 时则什么都不需要。

### 页面的一部分 {#a-part-of-the-page}

放在另一个 `UiProvider` 里的 `UiProvider` 只改变你传入的内容。背景请自己绘制：

```tsx file=src/DarkPart.tsx live
import { Button, Heading, Stack, Switch, UiProvider } from '@najimu/ui/react';

const box = {
  padding: 'var(--najimu-space-xl)',
  background: 'var(--najimu-bg)',
  borderRadius: 'var(--najimu-radius-m)',
};

export default function DarkPart() {
  return (
    <UiProvider theme="dark">
      <div style={box}>
        <Stack>
          <Heading level={2}>Always dark</Heading>
          <Switch defaultChecked>Notifications</Switch>
          <Stack row>
            <Button emphasis="strong">Save</Button>
            <Button>Cancel</Button>
          </Stack>
        </Stack>
      </div>
    </UiProvider>
  );
}
```

### 放在有自己主题的页面中 {#in-a-page-with-a-theme-of-its-own}

最外层的 `UiProvider` 会把主题和 `tokens` 也写到 `<html>` 元素上，供应用背后的页面使用。如果页面由其他机制管理，只放入少量 Najimu 组件，请用 `page={false}` 关闭这一行为。这样，语言、文字、主题和 `tokens` 只作用于 provider 里面，外面不会有任何改变：

```tsx file=src/Meeting.tsx live
import { Calendar, ja, UiProvider } from '@najimu/ui/react';
import { useState } from 'react';

export default function Meeting() {
  const [day, setDay] = useState('2026-12-26');
  return (
    <UiProvider page={false} locale="ja-JP" words={{ ja }}>
      <Calendar value={day} onChange={setDay} />
    </UiProvider>
  );
}
```

省略 `theme` 时，组件使用周围的主题：页面上有 `data-najimu-theme` 就用它，没有则为浅色。`useUi` 不知道周围的主题，在用它选择主题之前返回 `light`。

### 页面的顶部和底部 {#the-top-and-the-bottom-of-the-page}

放有最外层 `UiProvider` 的页面会停在顶部和底部，不会像 Mac 和 iPhone 上的页面那样回弹，所以看不到应用背后的内容。横向滑动返回上一页，以及从 `<iframe>` 里继续滚动外面的页面，都照常可用。传入 `page={false}` 时，页面的行为不变。

在手机上，下拉重新加载页面的操作也会随之失效。如果应用需要它，可以用 CSS 把两者都恢复：

```css
html {
  overscroll-behavior-y: auto;
}
```

## 使用自己的颜色 {#your-own-colors}

把 `tokens` 传给 `UiProvider`：颜色、圆角、尺寸和字体。颜色可以是两套主题共用的一个值，也可以每套主题各一个：

```tsx file=src/OwnLook.tsx live
import { Button, Stack, Switch, UiProvider, type Tokens } from '@najimu/ui/react';

const tokens: Tokens = {
  accent: { light: '#0f7b4d', dark: '#5fd39f' },
  radius: 10,
  controlHeight: 36,
};

export default function OwnLook() {
  return (
    <UiProvider tokens={tokens}>
      <Stack row>
        <Button emphasis="strong">Save</Button>
        <Button>Cancel</Button>
        <Switch defaultChecked>Notifications</Switch>
      </Stack>
    </UiProvider>
  );
}
```

- 与颜色配套的颜色会自动得出：它上面的文字（黑或白，取对比度更高的一个）、文字背后的浅色，以及 `accentText`，即调整到可以作为文字阅读的主色。如果你自己传入，则使用你的值。
- `radius`、`controlHeight` 和 `fontSize` 的单位是 px，更小和更大的一级会随之改变。`iconStyle` 是[图标的样式](./icons.md#styles)：`'line'`、`'solid'` 或 `'duotone'`。`iconCorners: 'sharp'` 让图标变成锐角，`iconStroke` 是线条粗细，`iconTone` 是双色调的填充浓度，在 0.2 不合适时才写。
- `space` 是组件之间的间距，单位是 px，不写时为 8，其他间距会随之改变。`headingSize` 是页面标题的字号，`fontWeight` 和 `fontWeightBold` 是正文和标题的粗细。
- `lineHeight` 是普通文字的行高，写成字号的倍数，不写时为 1.45。标题、代码和长文章保持自己的行高。
- `surfaceRaised` 是卡片、菜单、对话框和按钮的背景，不写时由 `surface` 得出。`buttonBorder` 是按钮的边框，不写时由 `text` 和 `surfaceRaised` 得出。
- `shadow` 是菜单、对话框等浮起内容的阴影，`shadowSmall` 是较小的阴影。两者都可以写任意 `box-shadow` 或 `'none'`。
- `chartColors: ['accent']` 会用你的主色绘制[图表](./charts.md#colors)和地图的第一个系列。其他系列的颜色可以接着写，最多再写七种。
- `track` 是进度条的空白部分。它由文字颜色得出，所以加深 `border` 不会让空的进度条看起来像是满的。
- 内部的 `UiProvider` 会继承它们，只改变你传给它的令牌。
- 更改令牌不会重新绘制内部的组件。请把对象放在组件之外或 state 中。

在开关、滑块等只靠颜色表示状态的地方，颜色与页面背景的对比度需要达到 3:1。浅黄色在浅色主题中达不到，所以这些组件会使用更深的色调；在深色主题中，深色则会变亮。按钮保持你传入的颜色。

令牌会写入 `style` 属性。如果你的 Content-Security-Policy 禁止它，请使用 CSS。

### 传入深色 {#colors-that-are-dark}

如果你的应用一次只用一组颜色，而这组颜色是深色，请同时传入 `theme="dark"`：

```tsx file=src/Night.tsx live
import { Button, Card, Muted, Stack, UiProvider, type Tokens } from '@najimu/ui/react';

const night: Tokens = {
  surfaceRaised: '#2b251c',
  buttonBorder: '#a08c68',
  text: '#f3ead9',
  textMuted: '#cdbfa5',
  accent: '#e8b44c',
};

export default function Night() {
  return (
    <UiProvider theme="dark" tokens={night}>
      <Card>
        <Stack>
          <Muted size="s">Changed yesterday</Muted>
          <Button>Change the clock</Button>
        </Stack>
      </Card>
    </UiProvider>
  );
}
```

在浅色主题中传入深色，只有一部分会协调。你没有传入的颜色、主色作为文字时的亮度、阴影，都由主题决定。滚动条和 `<select>` 的列表等由浏览器绘制的内容（`color-scheme`）也一样。`<html>` 上没有主题时，页面是 `color-scheme: light`。在服务器上绘制的页面和使用 `page={false}` 的页面，请在 [`<html>`](#pages-drawn-on-a-server) 上写 `data-najimu-theme="dark"`。

### 在 CSS 中设置 {#in-css}

也可以在你的 CSS 中分别为浅色、深色，以及用到的 `system` 设置变量。你的 CSS 不在级联层里，所以会优先：

```css
:root,
[data-najimu-theme] {
  --najimu-accent: #0f7b4d;
  --najimu-on-accent: #fff;
}

[data-najimu-theme='dark'] {
  --najimu-accent: #5fd39f;
  --najimu-on-accent: #0f1012;
}

@media (prefers-color-scheme: dark) {
  [data-najimu-theme='system'] {
    --najimu-accent: #5fd39f;
    --najimu-on-accent: #0f1012;
  }
}
```

只写在 `:root` 上是不够的：`UiProvider` 在自己的元素上设置主题，那里的值离组件更近。用 CSS 设置时不会自动计算配套的颜色，请检查 `--najimu-accent` 上的 `--najimu-on-accent`，以及 `--najimu-bg` 和 `--najimu-surface` 上的 `--najimu-accent-text`（不设置时与主色相同）是否达到 4.5:1。

## 变量一览 {#the-variables}

颜色：

- `--najimu-bg`、`--najimu-surface`、`--najimu-surface-raised`、`--najimu-surface-hover`：页面、页面上的面板、更上层的卡片和菜单（深色下稍亮）、指针所在的行
- `--najimu-text`、`--najimu-text-muted`：文字和辅助文字
- `--najimu-border`：线条和边框
- `--najimu-track`：尚未填满的部分，例如进度条的空白部分
- `--najimu-accent`、`--najimu-accent-soft`、`--najimu-on-accent`、`--najimu-accent-text`：主色、文字背后的浅主色、主色上的文字、用作文字的主色（不修改时与主色相同）
- `--najimu-accent-mark`、`--najimu-on-accent-mark`：在复选框等只靠颜色表示的地方使用的主色，以及它上面的内容
- `--najimu-success`、`--najimu-warning`、`--najimu-danger` 以及各自的 `-soft`：表示状态，不要用作装饰。`--najimu-on-danger` 是 `--najimu-danger` 上的文字
- `--najimu-button-bg`、`--najimu-button-border`、`--najimu-input-bg`、`--najimu-input-border`、`--najimu-input-text`、`--najimu-switch-on`、`--najimu-switch-off`、`--najimu-switch-knob`：只用于某一种控件

尺寸和文字，两套主题相同：

- `--najimu-space-2xs` 到 `--najimu-space-3xl`：2、4、6、8、12、16、24、32px
- `--najimu-text-s` 到 `--najimu-text-2xl`：14、16、18、26、36px
- `--najimu-line-height`：普通文字的行高，是字号的 1.45 倍
- `--najimu-weight-normal`、`--najimu-weight-medium`、`--najimu-weight-bold`：400、600、600
- `--najimu-radius-s`、`--najimu-radius-m`、`--najimu-radius-input`、`--najimu-radius-full`：圆角
- `--najimu-control-s`、`--najimu-control-m`、`--najimu-control-l`、`--najimu-control-xl`：控件高度，28、36、40、44px
- `--najimu-shadow-s`、`--najimu-shadow-m`：阴影
- `--najimu-motion-fast`、`--najimu-motion-slow`、`--najimu-motion-loop`：动画时长。对于在系统中选择减少动态效果的用户，全部为 0
- `--najimu-motion-wait`：显示“加载中”之前等待的时长，0.3 秒。对于选择减少动态效果的用户也保持不变

在 [Najimu 目录](https://aozame-io.github.io/najimu/catalog/)的令牌页面可以看到所有变量和它们的值。`--najimu-base-*` 是这些名称背后的原始颜色，会在没有通知的情况下改变，请不要使用。

在自己的 CSS 中使用同样的变量，你的部分在两套主题中都会与组件协调一致。

## 字体 {#fonts}

默认使用系统字体。

### Najimu 的字体 {#the-typeface-of-najimu}

Najimu 带有自己的字体：Geist 和 Geist Mono，只含拉丁字母，两者合计 43 KB。
在应用的任意位置导入一次：

```ts nocheck
import '@najimu/theme/fonts.css';
```

`--najimu-font` 和 `--najimu-font-mono` 把这些字体排在最前面，所以不需要再改别的。日文和中文仍使用系统字体，或你自己加载的字体。
不导入这个文件的应用不会带上任何字体。

### 自己的字体 {#your-own-fonts}

要使用自己的字体，请先加载，再在[令牌](#your-own-colors)中作为 `font` 和 `fontMono` 传入，或者设置变量：

```css
:root {
  --najimu-font: 'Inter', 'Noto Sans JP', system-ui, sans-serif;
  --najimu-font-mono: 'JetBrains Mono', ui-monospace, monospace;
}
```

请为应用中出现的每种文字指定字体。例如，Inter 不包含日文和中文字符。

## 动效 {#motion}

组件只在需要说明内容从哪里来、到哪里去时才会移动：

- 对话框、抽屉和轻提示在出现和消失时都有动画。菜单、选项列表、弹出框和工具提示只在出现时有动画，消失时立即消失
- 所选标签页或 `SegmentedControl` 选项的标记会滑动到下一个所选项
- `SortableList` 的行和仍然显示的轻提示会滑动到新的位置
- 在支持的浏览器中，`Disclosure` 会按内容高度展开和收起。`Progress` 和 `Meter` 会平滑变化到新的值

对于在系统中选择减少动态效果的用户，一切都不会移动。要对所有人关闭动画，请把时长设为 0：

```css
:root {
  --najimu-motion-fast: 0s;
  --najimu-motion-slow: 0s;
}
```

关闭的对话框或轻提示在淡出的 0.15 秒内仍留在页面中。在测试中，请等待它消失，例如使用 `waitFor`。打开的内容可以立即作为可见元素找到。

## 修改单个组件 {#change-one-component}

按钮、输入框等大多数控件接受 `size`（`s`、`m` 或 `l`）和 `accent`。链接、标签页、进度条、计量条和日历只接受 `accent`：

```tsx file=src/OwnButtons.tsx live
import { Button, Stack, TextField } from '@najimu/ui/react';

export default function OwnButtons() {
  return (
    <Stack>
      <Stack row>
        <Button size="s">Small</Button>
        <Button>Medium</Button>
        <Button size="l" emphasis="strong">
          Large
        </Button>
        <Button emphasis="strong" accent={{ light: '#b3261e', dark: '#ffb4ab' }}>
          Another color
        </Button>
      </Stack>
      <TextField aria-label="City" size="l" style={{ maxWidth: '20rem' }} />
    </Stack>
  );
}
```

与 `tokens` 一样，颜色上的文字会自动变为黑色或白色。请用 `accent` 传达含义，例如用于登录的服务的品牌色；整个应用的外观请用 `tokens` 设置。

`className` 和 `style` 用来调整组件在页面中的位置和宽度等。与 `accent` 一起使用时，`style` 必须是对象。

不要针对组件自己的类名（`najimu-button-btn` 等）编写 CSS。它们属于内部细节，任何版本都可能改变。

<!-- translated from: 1f2dc4fbe2ff -->
