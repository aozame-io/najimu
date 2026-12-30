# 安装 Najimu

```sh
bun add @najimu/ui
```

也可以使用 npm、pnpm 和 Yarn：`npm install @najimu/ui`。

每个框架有各自的入口，请只从你使用的那个导入：

- `@najimu/ui/react`：React 19 或更高版本
- `@najimu/ui/preact`：Preact 11 或更高版本
- `@najimu/ui/hono`：Hono 5 或更高版本

更旧的版本会报错并停止。npm 不会把两者安装在一起。Bun 可以安装，但使用 Hono 时构建会停止，使用 React 和 Preact 时应用会在启动时停止。

## 软件包 {#packages}

`@najimu/ui` 包含每个应用都会用到的组件，其余按用途分在各个软件包中。请只把需要的与 `@najimu/ui` 一起安装。所有软件包的版本相同，
更新时请一起更新。

| 软件包                 | 内容                                                                                      |
| ---------------------- | ----------------------------------------------------------------------------------------- |
| `@najimu/ui`           | 按钮、输入框、对话框、菜单、表格、日期、颜色、布局                                        |
| `@najimu/icons`        | 图标                                                                                      |
| `@najimu/chat`         | 消息、助手回复、回应、表情、语音、视频通话                                                |
| `@najimu/media`        | 图片、视频、音乐、录音、相机、裁剪                                                        |
| `@najimu/heic`         | 在打不开 HEIC 的浏览器中显示 iPhone 的照片                                                |
| `@najimu/files`        | 文件列表、上传、预览、CSV 和 JSON、字体、批注                                             |
| `@najimu/dashboard`    | 仪表盘、看板、日程、可编辑的表格                                                          |
| `@najimu/organization` | 成员、邀请、角色与权限、团队、组织切换                                                    |
| `@najimu/cards`        | 会员卡、支付卡、票券                                                                      |
| `@najimu/barcode`      | 二维码和条形码的显示与读取                                                                |
| `@najimu/devtools`     | 运行代码、框架、设备外框、页面工具                                                        |
| `@najimu/docs`         | [用 Markdown 生成的文档网站](https://github.com/aozame-io/najimu/tree/main/packages/docs) |
| `@najimu/charts`       | 图表                                                                                      |
| `@najimu/maps`         | 世界和国家地图                                                                            |
| `@najimu/street-map`   | 可看到街道的地图                                                                          |
| `@najimu/markdown`     | Markdown 的显示与编辑器                                                                   |
| `@najimu/code`         | 代码与变更                                                                                |
| `@najimu/pdf`          | PDF 文件                                                                                  |
| `@najimu/office`       | Excel 和 Word 文件                                                                        |
| `@najimu/model`        | 3D 模型                                                                                   |

`@najimu/theme`（颜色、尺寸和字体的 CSS）和 `@najimu/core`（`UiProvider`）会自动一起安装。

## 设置应用 {#set-up-your-app}

在 `<body>` 内用一个 `UiProvider` 包住整个应用：

```tsx file=src/main.tsx
import { UiProvider } from '@najimu/ui/react';
import { createRoot } from 'react-dom/client';

import './app.css';
import Hello from './Hello';

createRoot(document.querySelector('#root')!).render(
  <UiProvider locale="en-US">
    <Hello />
  </UiProvider>,
);
```

应用的[语言和地区](./languages.md)以及[主题](./theming.md#light-and-dark)也传给它。不传时，组件使用英文和浅色主题。

日文或中文的应用还要用 `words` 传入文字。只传 `locale` 时，变化的只有日期和数字，组件仍会用英文显示 `Required` 等文字。

```tsx nocheck
import { ja, UiProvider } from '@najimu/ui/react';

<UiProvider locale="ja-JP" words={{ ja }}>
```

忘记传入时，开发期间控制台会给出提示。

样式随组件一起引入：打包工具只会加入你用到的组件的样式。为此，请按名称导入组件。使用 `import * as ui` 或 `export *` 时，Bun 会加入所有组件的样式；esbuild 则无论怎么写都会全部加入。由 Hono 在服务器上绘制页面时，`UiProvider` 会把样式写进页面。

<!-- props: UiProvider Tokens -->

页面本身可以使用 [`AppLayout`](./components/layout.md#the-page-around-an-app)，它带有顶部栏和侧边的页面列表，也会设置文字和背景。不使用它时，请写在你自己的 CSS 中：

```css file=src/app.css
body {
  margin: 0;
  font: var(--najimu-text-m) / 1.45 var(--najimu-font);
  color: var(--najimu-text);
  background: var(--najimu-bg);
}
```

组件的样式都在级联层 `najimu` 中。层以外的 CSS 无论选择器是什么都会优先，所以修改样式从不需要 `!important`。

因此，作用于所有元素的规则（例如重置样式中的 `button { font: inherit; color: inherit }`）也会优先，标签页和工具按钮会失去自己的字重和颜色。请把这类规则放进 `najimu` 里面的层。这样无论你的 CSS 何时加载，组件的样式都优先于这些规则，而你其余的 CSS 仍然优先于组件：

```css
@layer najimu.reset {
  button,
  input,
  select,
  textarea {
    font: inherit;
    color: inherit;
  }
}
```

来自包的重置样式，可以用 `@import url('…') layer(najimu.reset);` 放进同一层。

## 第一个组件 {#a-first-component}

```tsx file=src/Hello.tsx live
import { Button, Notice, Stack } from '@najimu/ui/react';
import { useState } from 'react';

export default function Hello() {
  const [saved, setSaved] = useState(false);
  return (
    <Stack>
      <Stack row>
        <Button emphasis="strong" onClick={() => setSaved(true)}>
          Save
        </Button>
      </Stack>
      {saved ? <Notice tone="success">Everything is saved.</Notice> : null}
    </Stack>
  );
}
```

## 各框架的用法 {#your-framework}

每个页面都从空文件夹讲到第一个画面，并说明该框架需要注意的地方：

- [React](./frameworks/react.md)（Vite）
- [Next.js](./frameworks/nextjs.md)（服务器组件）
- [Astro](./frameworks/astro.md)（岛屿）
- [Preact](./frameworks/preact.md)（Vite）
- [Hono](./frameworks/hono.md)（在 Cloudflare Workers 等服务器上使用 hono/jsx）

不使用这些框架的页面，可以使用[无需框架的小部件](./without-a-framework.md)。

## 与 Tailwind CSS 一起使用 {#with-tailwind-css}

如果 Tailwind 的重置样式排在组件之后，按钮会失去边框和内边距。相反，如果 `rounded-full` 等 Tailwind 的类排在组件之前，写在组件上也不会生效。在 CSS 的开头加一行，就能把顺序全部排好：

```css
@layer theme, base, najimu, components, utilities;
@import 'tailwindcss';
```

请在导入 Najimu 的任何内容**之前**导入这个 CSS 文件，放在 `src/main.tsx` 或根布局的第一行。层的顺序由最先写出层名的文件决定，所以在组件之后导入时，这一行不起作用。

## 不经过打包工具的页面 {#pages-without-a-bundler}

如果 React 或 Preact 只在服务器上绘制，也没有面向浏览器的打包工具，就没有东西带来样式。请在那里链接 `@najimu/ui/styles.css`，它把全部样式放在一个文件中。其他页面不要链接它，否则样式会加载两次。

## 浏览器 {#browsers}

打开对话框的按钮使用浏览器的 `command` 和 `commandfor` 属性。主要浏览器从以下版本开始支持：

- Chrome 和 Edge 135（2025 年 4 月）
- Firefox 144（2025 年 10 月）
- Safari 26.2（2025 年 12 月）

Najimu 面向最新的 Chrome、Edge、Firefox 和 Safari。对于更早的浏览器，请在应用之前加载 invoker commands 的 polyfill，或者用自己的状态保存 `Dialog` 的 `open`。

自动测试在 Chrome 中运行。其中操作组件的测试也在 Firefox 和 Safari 的引擎 WebKit 中运行。

## 确认是否生效 {#check-that-it-works}

渲染一个 `Button`。如果它看起来是浏览器的原生按钮，说明缺少样式：使用 Hono 时请检查 `UiProvider`，其他情况请检查打包工具能否处理包所导入的 CSS。如果深色主题下页面仍是白色，说明缺少 `body` 的规则。

<!-- translated from: 4df81098c793 -->
