# Preact で Najimu を使う

部品も props も React と同じで、`@najimu/ui/preact` から読み込みます。[Vite](https://vite.dev) でアプリを作るときの始め方です。

```sh
bun create vite my-app --template preact-ts
cd my-app
bun add @najimu/ui
```

Preact 11 以上が要ります。`preact/compat` は要らず、Vite の設定も変えなくて構いません。このページは Preact 11.3 と Vite 8.4 で確かめました。

## 組み込む {#set-it-up}

`src/index.css` の中身を、次のものに置き換えます。テンプレートの CSS は、最初に表示されるページのために `h1`、`h2`、`#app` の見た目を決めていて、
[部品より優先されます](../install.md#set-up-your-app)。

```css
body {
  margin: 0;
  font: var(--najimu-text-m) / 1.45 var(--najimu-font);
  color: var(--najimu-text);
  background: var(--najimu-bg);
}
```

次に、`src/main.tsx` でアプリを `UiProvider` で包みます。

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

## 最初の画面 {#the-first-screen}

`src/app.tsx` に書きます。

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

## React と違うところ {#what-differs-from-react}

- **文字の入力は `onInput` で受け取ります。** Preact の `onChange` は、欄から離れるまで呼ばれません
- **フォームには `onSubmit` を渡し**、`event.preventDefault()` を呼びます。`action` に関数を渡せるのは React の機能です
- このガイドの例は React で書いてあります。部品は `@najimu/ui/preact` から、フックは `preact/hooks` から読み込んでください
- **1 つのページは、1 回の `render()` で描きます。** Preact の `useId` は `render()` ごとに最初から数えるので、何か所かを別々の `render()` で描くと id が重なり、ボタンを押すとほかの `Popover` が開きます。ページの別の場所に描くときは、`preact` の `createPortal` を使ってください

## うまくいかないとき {#if-something-is-wrong}

- **ボタンの枠や余白がない**: リセット CSS か Tailwind が部品より優先されています。[Tailwind CSS と一緒に使う](../install.md#with-tailwind-css)を見てください
- **サーバーだけで描いたページにスタイルがない**: スタイルを読み込む仕組みがありません。[バンドラーを通らないページ](../install.md#pages-without-a-bundler)を見てください

<!-- translated from: 1ad95424d0cd -->
