# Astro で Najimu を使う

Astro は React や Preact の部品を描けます。このページでは React を使います。Preact は[最後](#with-preact)に説明します。

```sh
bun create astro my-app
cd my-app
bun astro add react
bun add @najimu/ui
```

Astro 7.5 で、ビルドのときにページを作る形で確かめました。

## 動かない部分とアイランド {#static-parts-and-islands}

`.astro` ファイルに書いた部品は、ただの HTML になります。`Heading` や `Badge` のほか、ボタンで開く `Dialog` も、JavaScript なしで使えます。`useToast` を使うフォームのように
操作に反応するものは、アイランドにします。自分の部品を作り、`client:load`、`client:idle`、`client:visible` のどれかを付けてください。

**アイランドは、1 つずつが別のアプリです。** `UiProvider` が中の部品に伝える言語やテーマは、ページからアイランドにも、アイランドから別のアイランドにも届きません。
そのため、`UiProvider` はアイランドごとに置き、テーマはどのアイランドからも見える `<html>` 要素に書きます。`UiProvider` の設定は
`src/components/Island.tsx` に 1 回だけ書きます。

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

`page={false}` を付けて `theme` を渡さないと、部品は `<html>` のテーマに従います。自分の `tokens` と `words` もここに書くと、全部のアイランドで同じになります。

## レイアウト {#the-layout}

`src/layouts/Layout.astro` で、`<html>` にテーマを書きます。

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

スクリプトが要るのは、利用者が[テーマを選べる](#choose-the-theme)ページだけです。`ClientRouter` は使わなくても構いません。使うと、ページを移るたびに `<html>` が
書き直されるので、そのあとでスクリプトがテーマを付け直します。

ページの色は `src/styles/global.css` で決めます。

```css
body {
  margin: 0;
  font: var(--najimu-text-m) / 1.45 var(--najimu-font);
  color: var(--najimu-text);
  background: var(--najimu-bg);
}
```

## 最初のページ {#the-first-page}

アイランドの `src/components/InviteForm.tsx` です。`useToast` は自分を囲む `Toasts` を探すので、フックは `Island` の中に置いた部品で呼びます。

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

ページの `src/pages/index.astro` です。ここの `Island` には `client:` を付けていないので、動かない部分に言語を伝えるだけです。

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

## テーマを選べるようにする {#choose-the-theme}

`useUi` の `setTheme` で変わるのは、そのアイランドの中だけです。ページ全体を切り替えるスイッチは、`<html>` に書き込みます。`src/components/ThemeSwitch.tsx` に置きます。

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

## できないこと {#what-does-not-work}

- **`.astro` ファイルに `FormField` や `Tooltip` を直接書くこと。** どちらも子として関数を受け取りますが、Astro は関数を渡しません。ビルドが
  「children is not a function」で止まるので、`.tsx` ファイルに書いてください
- **`.astro` ファイルで `onClick` を渡すこと。** Astro は関数をブラウザーに送りません。エラーも出ず、ボタンを押しても何も起きません
- **2 つのアイランドのトーストを、重ならないように並べること。** `Toasts` はアイランドごとにあるので、同時に出すと重なることがあります。関係のあるものは
  1 つのアイランドにまとめてください

## 0.2.0-alpha.6 以前のバージョン {#version-020-alpha6-and-earlier}

0.2.0-alpha.6 以前では、設定が 1 つ要ります。`astro.config.mjs` で、Najimu のパッケージを Vite が読むようにします。

```js nocheck
import react from '@astrojs/react';
import { defineConfig } from 'astro/config';

export default defineConfig({
  integrations: [react()],
  vite: { resolve: { noExternal: [/^@najimu\//] } },
});
```

**この設定がないと、`astro dev` では正しく見えていても、`astro build` のあとで一部のスタイルが消えます。** Astro がパッケージの読み込みを Node.js に任せるので、
アイランドの中で使っていない部品のスタイルが入らないためです。

## Preact で使う {#with-preact}

`bun astro add preact` で入れます。部品は `@najimu/ui/preact` から、フックは `preact/hooks` から import してください。
フォームは、`action` に関数を渡す代わりに `onSubmit` を使います。ほかはこのページのとおりです。

<!-- translated from: 2bb97ad475b4 -->
