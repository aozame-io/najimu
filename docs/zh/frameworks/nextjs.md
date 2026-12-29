# 在 Next.js 中使用 Najimu

```sh
bun create next-app my-app
cd my-app
bun add @najimu/ui
```

本页针对 App Router，无需修改 `next.config.ts`。在 Next.js 16.5 和 Turbopack 上确认过。

## 接入 {#set-it-up}

`navigate` 是函数，所以 `UiProvider` 要放在以 `'use client'` 开头的单独文件 `app/providers.tsx` 中。传入 `navigate` 后，组件中的链接切换页面时不会重新加载：

```tsx nocheck
'use client';

import { Toasts, UiProvider } from '@najimu/ui/react';
import { useRouter } from 'next/navigation';

export function Providers({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  return (
    <UiProvider locale="en-US" theme="system" navigate={router.push}>
      <Toasts>{children}</Toasts>
    </UiProvider>
  );
}
```

请把它放进根布局 `app/layout.tsx`。你自己的 CSS 要在 providers **之前**导入。主题也要写在 `<html>` 上，这样第一次绘制时颜色就是对的：

```tsx nocheck
import './globals.css';
import { Providers } from './providers';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-najimu-theme="system">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

除非你另作选择，`create-next-app` 会装上 Tailwind CSS。这时 `app/globals.css` 如下。不使用 Tailwind 时，请去掉前两行：

```css
@layer theme, base, najimu, components, utilities;
@import 'tailwindcss';

body {
  margin: 0;
  font: var(--najimu-text-m) / 1.45 var(--najimu-font);
  color: var(--najimu-text);
  background: var(--najimu-bg);
}
```

第一行把组件排在 Tailwind 的重置样式和类之间，说明见[与 Tailwind CSS 一起使用](../install.md#with-tailwind-css)。

## 服务器组件 {#server-components}

组件自身带有 `'use client'`，所以服务器组件可以直接绘制它们。对话框由浏览器打开，不需要你写代码：

```tsx nocheck
import { Button, Dialog, DialogActions, Heading, Stack } from '@najimu/ui/react';

import { InviteForm } from './invite-form';

export default function Home() {
  return (
    <main style={{ maxWidth: 480, margin: '0 auto', padding: 24 }}>
      <Stack>
        <Heading level={1}>Your team</Heading>
        <InviteForm />
        <Button opens="leave" tone="danger">
          Leave…
        </Button>
        <Dialog id="leave" title="Leave the team?">
          <DialogActions>
            <Button closes="leave">Cancel</Button>
          </DialogActions>
        </Dialog>
      </Stack>
    </main>
  );
}
```

## 需要 `'use client'` 的内容 {#what-needs-use-client}

函数不能从服务器组件传给客户端组件。请把下面这些放到以 `'use client'` 开头的你自己的文件里：

- 所有带 `onClick`、`onChange` 等的内容
- `FormField` 和 `Tooltip`，因为它们的子元素是函数
- 所有调用 Hook 的内容，例如 `useToast` 或 `useUi`

所以上面的表单放在这样的文件 `app/invite-form.tsx` 中：

```tsx nocheck
'use client';

import { Button, FormField, Stack, TextField, useToast } from '@najimu/ui/react';

import { invite } from './actions';

export function InviteForm() {
  const toast = useToast();
  return (
    <form
      action={async (form) => {
        const email = await invite(form);
        toast(`Invited ${email}.`, { tone: 'success' });
      }}
    >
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
```

它调用的函数在 `app/actions.ts` 中，在服务器上运行：

```ts nocheck
'use server';

export async function invite(form: FormData): Promise<string> {
  return String(form.get('email'));
}
```

## 遇到问题时 {#if-something-is-wrong}

- **出现“Functions cannot be passed directly to Client Components”**：服务器组件绘制了 `FormField` 或 `Tooltip`，或传入了 `onClick`。请把这部分移到带有 `'use client'` 的文件中
- **按钮没有边框或内边距**：`providers` 在 `globals.css` 之前导入，或者缺少 `@layer` 这一行
- **深色主题下页面会白一下**：`<html>` 上缺少 `data-najimu-theme`。如果用户可以选择主题，请把选择保存在 cookie 中，见[在服务器上绘制的页面](../theming.md#pages-drawn-on-a-server)

<!-- translated from: 1dcb2e8ab1ce -->
