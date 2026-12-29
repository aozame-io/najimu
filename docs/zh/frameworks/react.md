# 在 React 中使用 Najimu

本页用 [Vite](https://vite.dev) 创建应用。Next.js 和 Astro 请看 [Next.js](./nextjs.md) 和 [Astro](./astro.md)。

```sh
bun create vite my-app --template react-ts
cd my-app
bun add @najimu/ui
```

需要 React 19 或更高版本，无需修改 Vite 的设置。本页在 React 19.3 和 Vite 8.4 上确认过。

## 接入 {#set-it-up}

请替换 `src/index.css` 的内容。模板自带的 CSS 为它的起始页设置了 `h1`、`h2` 和 `#root` 的样式，[会覆盖组件的样式](../install.md#set-up-your-app)：

```css file=src/index.css
body {
  margin: 0;
  font: var(--najimu-text-m) / 1.45 var(--najimu-font);
  color: var(--najimu-text);
  background: var(--najimu-bg);
}
```

然后用 `UiProvider` 包住应用。`Toasts` 用来显示 `useToast` 的简短消息：

```tsx file=src/main.tsx
import { Toasts, UiProvider } from '@najimu/ui/react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import './index.css';
import App from './App';

createRoot(document.querySelector('#root')!).render(
  <StrictMode>
    <UiProvider locale="en-US" theme="system">
      <Toasts>
        <App />
      </Toasts>
    </UiProvider>
  </StrictMode>,
);
```

## 第一个画面 {#the-first-screen}

```tsx file=src/App.tsx
import { Button, FormField, Heading, Stack, TextField, useToast } from '@najimu/ui/react';

export default function App() {
  const toast = useToast();
  const invite = (form: FormData) => {
    toast(`Invited ${String(form.get('email'))}.`, { tone: 'success' });
  };
  return (
    <main style={{ maxWidth: 480, margin: '0 auto', padding: 24 }}>
      <form action={invite}>
        <Stack>
          <Heading level={1}>Your team</Heading>
          <FormField label="Email">
            {(control) => <TextField {...control} type="email" name="email" required />}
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

运行 `bun dev` 就能看到。模板的 `App.css` 和图片可以删除。

## 与路由一起使用 {#with-a-router}

给 `UiProvider` 传入 `navigate` 后，组件中的链接切换页面时不会重新加载。React Router 的 `useNavigate` 只能在路由器内部使用，所以 `UiProvider` 也要放在路由器里面：

```tsx nocheck
import { UiProvider } from '@najimu/ui/react';
import type { ReactNode } from 'react';
import { BrowserRouter, useNavigate } from 'react-router';

function Ui({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  return <UiProvider navigate={(href) => void navigate(href)}>{children}</UiProvider>;
}

export function Root({ children }: { children: ReactNode }) {
  return (
    <BrowserRouter>
      <Ui>{children}</Ui>
    </BrowserRouter>
  );
}
```

## 遇到问题时 {#if-something-is-wrong}

- **按钮没有边框或内边距**：重置样式或 Tailwind 覆盖了组件的样式。请看[与 Tailwind CSS 一起使用](../install.md#with-tailwind-css)
- **深色主题下页面仍是白色**：缺少上面的 `body` 规则
- **出现“useToast needs `<Toasts>` around the app”**：调用 `useToast` 的组件不在 `Toasts` 里面。绘制 `Toasts` 的组件自身不能调用它

<!-- translated from: bf489bbf814d -->
