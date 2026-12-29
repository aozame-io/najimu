# 在 Astro 中使用 Najimu

Astro 可以绘制 React 或 Preact 的组件。本页使用 React，Preact 请看[最后一节](#with-preact)。

```sh
bun create astro my-app
cd my-app
bun astro add react
bun add @najimu/ui
```

本页在 Astro 7.5 上确认过，页面在构建时生成。

## 静态部分与岛屿 {#static-parts-and-islands}

写在 `.astro` 文件里的组件是普通的 HTML，不需要 JavaScript，例如 `Heading`、`Badge`，还有用按钮打开的 `Dialog`。会响应用户操作的内容（例如使用 `useToast` 的表单）要做成岛屿：写一个自己的组件，加上 `client:load`、`client:idle` 或 `client:visible`。

**每个岛屿都是一个独立的应用。** `UiProvider` 向内传递的内容，既不能从页面传进岛屿，也不能从一个岛屿传到另一个岛屿。所以每个岛屿都要有自己的 `UiProvider`，主题则写在所有岛屿都能看到的 `<html>` 元素上。请在 `src/components/Island.tsx` 中只写一次：

```tsx file=src/components/Island.tsx
import { Toasts, UiProvider } from '@najimu/ui/react';
import type { ReactNode } from 'react';

export function Island({ children }: { children?: ReactNode }) {
  return (
    <UiProvider locale="en-US" page={false}>
      <Toasts>{children}</Toasts>
    </UiProvider>
  );
}
```

加上 `page={false}` 且不传 `theme` 时，组件采用 `<html>` 上的主题。你自己的 `tokens` 和 `words` 也写在这里，这样所有岛屿都一致。

## 布局 {#the-layout}

`src/layouts/Layout.astro` 把主题写在 `<html>` 上：

```astro
---
import { ClientRouter } from 'astro:transitions';
import '../styles/global.css';

const { title } = Astro.props;
---

<html lang="en" data-najimu-theme="system">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <title>{title}</title>
    <ClientRouter />
    <script is:inline>
      const showTheme = () => {
        document.documentElement.dataset.najimuTheme = localStorage.getItem('theme') ?? 'system';
      };
      showTheme();
      document.addEventListener('astro:after-swap', showTheme);
    </script>
  </head>
  <body>
    <slot />
  </body>
</html>
```

只有用户可以[选择主题](#choose-the-theme)的页面才需要这段脚本。`ClientRouter` 可用可不用。它在每次切换页面时都会重写 `<html>`，所以脚本会在那之后重新设置主题。

`src/styles/global.css` 设置页面的颜色：

```css
body {
  margin: 0;
  font: var(--najimu-text-m) / 1.45 var(--najimu-font);
  color: var(--najimu-text);
  background: var(--najimu-bg);
}
```

## 第一个页面 {#the-first-page}

下面是岛屿 `src/components/InviteForm.tsx`。`useToast` 会寻找包住自己的 `Toasts`，所以要在 `Island` 里面的组件中调用：

```tsx file=src/components/InviteForm.tsx
import { Button, FormField, Stack, TextField, useToast } from '@najimu/ui/react';

import { Island } from './Island';

function Form() {
  const toast = useToast();
  const invite = (form: FormData) => {
    toast(`Invited ${String(form.get('email'))}.`, { tone: 'success' });
  };
  return (
    <form action={invite}>
      <Stack>
        <FormField label="Email">
          {(control) => <TextField {...control} type="email" name="email" required />}
        </FormField>
        <Button type="submit" emphasis="strong">
          Invite
        </Button>
      </Stack>
    </form>
  );
}

export default function InviteForm() {
  return (
    <Island>
      <Form />
    </Island>
  );
}
```

下面是页面 `src/pages/index.astro`。这里的 `Island` 没有 `client:`，只用来把语言告诉静态部分：

```astro
---
import { Badge, Button, Dialog, DialogActions, Heading, Stack } from '@najimu/ui/react';
import InviteForm from '../components/InviteForm';
import { Island } from '../components/Island';
import ThemeSwitch from '../components/ThemeSwitch';
import Layout from '../layouts/Layout.astro';
---

<Layout title="Your team">
  <Island>
    <Stack>
      <Heading level={1}>Your team</Heading>
      <Badge tone="success">Active</Badge>
      <InviteForm client:load />
      <ThemeSwitch client:load />
      <Button opens="leave" tone="danger">Leave…</Button>
      <Dialog id="leave" title="Leave the team?">
        <DialogActions>
          <Button closes="leave">Cancel</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  </Island>
</Layout>
```

## 选择主题 {#choose-the-theme}

`useUi` 的 `setTheme` 只改变它所在的岛屿。要切换整个页面，开关需要写入 `<html>`，代码放在 `src/components/ThemeSwitch.tsx` 中：

```tsx file=src/components/ThemeSwitch.tsx
import { SegmentedControl, type Theme } from '@najimu/ui/react';
import { useEffect, useState } from 'react';

import { Island } from './Island';

const THEMES: { id: Theme; title: string }[] = [
  { id: 'light', title: 'Light' },
  { id: 'dark', title: 'Dark' },
  { id: 'system', title: 'System' },
];

export default function ThemeSwitch() {
  const [theme, setTheme] = useState<Theme>('system');
  useEffect(() => {
    const saved = THEMES.find(({ id }) => id === localStorage.getItem('theme'));
    if (saved) setTheme(saved.id);
  }, []);
  const change = (next: Theme) => {
    setTheme(next);
    localStorage.setItem('theme', next);
    document.documentElement.dataset['najimuTheme'] = next;
  };
  return (
    <Island>
      <SegmentedControl label="Theme" items={THEMES} value={theme} onChange={change} />
    </Island>
  );
}
```

## 做不到的事 {#what-does-not-work}

- **在 `.astro` 文件中直接写 `FormField` 或 `Tooltip`。** 它们的子元素是函数，而 Astro 不会传递函数。构建会因“children is not a function”而停止。请把它们写在 `.tsx` 文件中
- **在 `.astro` 文件中传入 `onClick`。** Astro 不会把函数发送到浏览器，也不会报错，按钮按下后没有任何反应
- **把两个岛屿的消息排在一起。** 每个岛屿有自己的 `Toasts`，同时出现时可能会重叠。请把相关的内容放进同一个岛屿

## 0.2.0-alpha.6 及更早版本 {#version-020-alpha6-and-earlier}

这些版本需要一项设置。请在 `astro.config.mjs` 中让 Vite 读取 Najimu 的包：

```js nocheck
import react from '@astrojs/react';
import { defineConfig } from 'astro/config';

export default defineConfig({
  integrations: [react()],
  vite: { resolve: { noExternal: [/^@najimu\//] } },
});
```

**没有这项设置时，`astro dev` 看起来正常，但 `astro build` 之后会缺少一部分样式。** 因为 Astro 会把这些包交给 Node.js 加载，没有用在岛屿中的组件就会丢失样式。

## 使用 Preact {#with-preact}

请运行 `bun astro add preact`。组件从 `@najimu/ui/preact` 导入，Hook 从 `preact/hooks` 导入。表单使用 `onSubmit`，而不是在 `action` 中传入函数。其余与本页相同。

<!-- translated from: 2bb97ad475b4 -->
