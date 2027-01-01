# 在 Preact 中使用 Najimu

组件和属性与 React 相同，从 `@najimu/ui/preact` 导入。本页用 [Vite](https://vite.dev) 创建应用：

```sh
bun create vite my-app --template preact-ts
cd my-app
bun add @najimu/ui
```

需要 Preact 11 或更高版本。不需要 `preact/compat`，也无需修改 Vite 的设置。本页在 Preact 11.3 和 Vite 8.4 上确认过。

## 接入 {#set-it-up}

请替换 `src/index.css` 的内容。模板自带的 CSS 为它的起始页设置了 `h1`、`h2` 和 `#app` 的样式，[会覆盖组件的样式](../install.md#set-up-your-app)：

```css
body {
  margin: 0;
  font: var(--najimu-text-m) / 1.45 var(--najimu-font);
  color: var(--najimu-text);
  background: var(--najimu-bg);
}
```

然后在 `src/main.tsx` 中用 `UiProvider` 包住应用：

```tsx nocheck
import { Toasts, UiProvider } from '@najimu/ui/preact';
import { render } from 'preact';

import './index.css';
import { App } from './app';

render(
  <UiProvider locale="en-US" theme="system">
    <Toasts>
      <App />
    </Toasts>
  </UiProvider>,
  document.querySelector('#app')!,
);
```

## 第一个画面 {#the-first-screen}

写在 `src/app.tsx` 中：

```tsx nocheck
import { Button, FormField, Heading, Stack, TextField, useToast } from '@najimu/ui/preact';
import { useState } from 'preact/hooks';

export function App() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  return (
    <main style={{ maxWidth: 480, margin: '0 auto', padding: 24 }}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          toast(`Invited ${email}.`, { tone: 'success' });
        }}
      >
        <Stack>
          <Heading level={1}>Your team</Heading>
          <FormField label="Email">
            {(control) => (
              <TextField
                {...control}
                type="email"
                value={email}
                onInput={(event) => setEmail(event.currentTarget.value)}
                required
              />
            )}
          </FormField>
          <Button type="submit" emphasis="strong">
            Invite
          </Button>
        </Stack>
      </form>
    </main>
  );
}
```

## 与 React 的不同 {#what-differs-from-react}

- **用 `onInput` 监听输入。** 在 Preact 中，`onChange` 要等用户离开输入框才会触发
- **表单使用 `onSubmit`**，并调用 `event.preventDefault()`。在 `action` 中传入函数是 React 的功能
- 本指南的示例用 React 编写。请从 `@najimu/ui/preact` 导入组件，从 `preact/hooks` 导入 Hook
- **一个页面只用一次 `render()` 绘制。** Preact 的 `useId` 在每次 `render()` 时从头计数，所以分别用 `render()` 绘制的几处会得到相同的 id，按下按钮时会打开另一个 `Popover`。要绘制到页面的其他位置，请在其中使用 `preact` 的 `createPortal`

## 遇到问题时 {#if-something-is-wrong}

- **按钮没有边框或内边距**：重置样式或 Tailwind 覆盖了组件的样式。请看[与 Tailwind CSS 一起使用](../install.md#with-tailwind-css)
- **只在服务器上绘制的页面没有样式**：没有东西把样式带到那里。请看[不经过打包工具的页面](../install.md#pages-without-a-bundler)

<!-- translated from: 1ad95424d0cd -->
