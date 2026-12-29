# React で Najimu を使う

[Vite](https://vite.dev) でアプリを作るときの始め方です。Next.js と Astro は、[Next.js](./nextjs.md) と [Astro](./astro.md) のページを見てください。

```sh
bun create vite my-app --template react-ts
cd my-app
bun add @najimu/ui
```

React 19 以上が要ります。Vite の設定は変えなくて構いません。このページは React 19.3 と Vite 8.4 で確かめました。

## 組み込む {#set-it-up}

`src/index.css` の中身を、次のものに置き換えます。テンプレートの CSS は、最初に表示されるページのために `h1`、`h2`、`#root` の見た目を決めていて、
[部品より優先されます](../install.md#set-up-your-app)。

```css file=src/index.css
body {
  margin: 0;
  font: var(--najimu-text-m) / 1.45 var(--najimu-font);
  color: var(--najimu-text);
  background: var(--najimu-bg);
}
```

次に、アプリを `UiProvider` で包みます。`Toasts` は、`useToast` で短いメッセージを出すのに使います。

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

## 最初の画面 {#the-first-screen}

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

`bun dev` で表示できます。テンプレートの `App.css` と画像は消して構いません。

## ルーターと一緒に使う {#with-a-router}

`UiProvider` に `navigate` を渡すと、部品の中のリンクが、読み込み直さずにページを移動します。React Router の `useNavigate` はルーターの中でしか
使えないので、`UiProvider` もルーターの中に置きます。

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

## うまくいかないとき {#if-something-is-wrong}

- **ボタンの枠や余白がない**: リセット CSS か Tailwind が部品より優先されています。[Tailwind CSS と一緒に使う](../install.md#with-tailwind-css)を見てください
- **ダークテーマでページが白いまま**: 上の `body` の指定がありません
- **「useToast needs `<Toasts>` around the app」と出る**: `useToast` を呼ぶ部品が `Toasts` の中にありません。`Toasts` を描く部品自身からは呼べません

<!-- translated from: bf489bbf814d -->
