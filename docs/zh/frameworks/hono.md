# 在 Hono 中使用 Najimu

在服务器上，`hono/jsx` 把组件变成 HTML，`UiProvider` 把样式写进页面。许多页面在浏览器中完全不需要 JavaScript。本页使用 Cloudflare Workers，组件在 Bun、Deno 和 Node.js 上的用法相同。

```sh
bun create hono my-app --template cloudflare-workers
cd my-app
bun add @najimu/ui
```

需要 Hono 5 或更高版本。本页使用 Hono 5.0 和 Vite 8.4，在本地的 Workers 运行时上确认过。

模板把页面写在 `src/index.ts` 中。要使用 JSX，请把它改名为 `src/index.tsx`，并同时修改 `cloudflare.config.ts` 中的文件名。模板的 `tsconfig.json` 已经包含 JSX 所需的 `"jsx": "react-jsx"` 和 `"jsxImportSource": "hono/jsx"`。

## 不使用 JavaScript 的页面 {#a-page-without-javascript}

所有页面共用的外层写在 `src/page.tsx` 中：

```tsx nocheck
import { UiProvider } from '@najimu/ui/hono';
import type { Child } from 'hono/jsx';

const css = `body {
  margin: 0;
  font: var(--najimu-text-m) / 1.45 var(--najimu-font);
  color: var(--najimu-text);
  background: var(--najimu-bg);
}`;

export function Page({ title, children }: { title: string; children?: Child }) {
  return (
    <html lang="en" data-najimu-theme="system">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width" />
        <title>{title}</title>
        <style dangerouslySetInnerHTML={{ __html: css }} />
      </head>
      <body>
        <UiProvider locale="en-US" theme="system">
          {children}
        </UiProvider>
      </body>
    </html>
  );
}
```

页面写在 `src/index.tsx` 中：

```tsx nocheck
import {
  Button,
  Dialog,
  DialogActions,
  FormField,
  Heading,
  Stack,
  TextField,
} from '@najimu/ui/hono';
import { Hono } from 'hono';

import { Page } from './page';

const app = new Hono();

app.get('/', (c) =>
  c.html(
    <Page title="Your team">
      <Stack>
        <Heading level={1}>Your team</Heading>
        <form method="post" action="/invite">
          <Stack>
            <FormField label="Email">
              {(control) => <TextField {...control} type="email" name="email" required />}
            </FormField>
            <Button type="submit" emphasis="strong">
              Invite
            </Button>
          </Stack>
        </form>
        <Button opens="leave" tone="danger">
          Leave…
        </Button>
        <Dialog id="leave" title="Leave the team?">
          <DialogActions>
            <Button closes="leave">Cancel</Button>
          </DialogActions>
        </Dialog>
      </Stack>
    </Page>,
  ),
);

app.post('/invite', async (c) => {
  const form = await c.req.formData();
  return c.html(
    <Page title="Invited">
      <Heading level={1}>Invited {String(form.get('email'))}</Heading>
    </Page>,
  );
});

export default app;
```

提交表单和打开对话框都由浏览器自己完成。`Disclosure`、`Accordion` 和链接也一样。

`UiProvider` 会把全部组件的样式写进每个页面，约 190 KB，用 gzip 压缩后为 26 KB。如果 Content-Security-Policy 较严格，请传入 `style-src` 的 nonce：`<UiProvider nonce={nonce}>`。

## 需要 JavaScript 的部分 {#a-part-that-needs-javascript}

`ComboBox`、`Calendar`、`DatePicker` 等有状态的组件，要在浏览器中用 `hono/jsx/dom` 运行。构建后脚本的文件名会改变，`vite-ssr-components` 这个包可以找到它：

```sh
bun add -d vite-ssr-components
```

把它加到 `vite.config.ts` 中：

```ts nocheck
import { cloudflare } from '@cloudflare/vite-plugin';
import { defineConfig } from 'vite';
import ssr from 'vite-ssr-components/plugin';

export default defineConfig({
  plugins: [cloudflare(), ssr()],
});
```

在 `src/page.tsx` 的 `<head>` 中，在已有内容旁边加载脚本：

```tsx nocheck
import { Script, ViteClient } from 'vite-ssr-components/hono';

<head>
  <ViteClient />
  <Script src="/src/client.tsx" />
</head>;
```

在页面中用 `<div id="day" />` 留出位置，再在 `src/client.tsx` 中绘制内容：

```tsx nocheck
import { DatePicker, UiProvider } from '@najimu/ui/hono';
import { useState } from 'hono/jsx';
import { render } from 'hono/jsx/dom';

function Day() {
  const [day, setDay] = useState<string | undefined>('2026-12-29');
  return (
    <UiProvider locale="en-US" page={false}>
      <DatePicker aria-label="First day" value={day} onChange={setDay} />
    </UiProvider>
  );
}

const place = document.querySelector('#day');
if (place instanceof HTMLElement) render(<Day />, place);
```

这是一个独立的应用，所以有自己的 `UiProvider`。加上 `page={false}` 且不传 `theme` 时，它采用页面的主题。为了使用浏览器的类型，请在 `tsconfig.json` 的 `lib` 中加上 `"DOM"` 和 `"DOM.Iterable"`。

## 与 React 的不同 {#what-differs-from-react}

- hono/jsx 的 `hydrateRoot` 会重新绘制服务器发送的内容，在那之前打开的对话框或输入的文字会丢失。请把可交互的部分拆小，各自使用一个根节点
- `Select` 在直接写在其中的 `<option>` 里查找与 `value` 或 `defaultValue` 对应的选项。由你自己的组件绘制的 `<option>`，请写上 `selected`
- 用 `onInput` 监听输入，而不是 `onChange`

## 遇到问题时 {#if-something-is-wrong}

- **页面没有样式**：没有用 `UiProvider` 包住页面，或者样式被 Content-Security-Policy 拦截了。被拦截时请传入 `nonce`
- **`DatePicker` 或 `ComboBox` 打不开**：它只在服务器上绘制过。请像上面那样在浏览器中绘制

<!-- translated from: 87b44a8e53f2 -->
