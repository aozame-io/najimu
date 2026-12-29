# Next.js で Najimu を使う

```sh
bun create next-app my-app
cd my-app
bun add @najimu/ui
```

App Router で使うときのページです。`next.config.ts` の設定は変えなくて構いません。Next.js 16.5 と Turbopack で確かめました。

## 組み込む {#set-it-up}

`navigate` は関数なので、`UiProvider` は `'use client'` で始まる自分のファイル `app/providers.tsx` に置きます。`navigate` を渡すと、部品の中のリンクが、
読み込み直さずにページを移動します。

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

これをルートレイアウトの `app/layout.tsx` に置きます。自分の CSS は、providers より**先に** import してください。テーマは `<html>` にも書きます。そうすると、
最初に表示されたときから正しい色になります。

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

`create-next-app` は、選ばなければ Tailwind CSS も入れます。そのときの `app/globals.css` は次のとおりです。Tailwind を使わないなら、最初の 2 行は要りません。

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

1 行目は、部品のスタイルを Tailwind のリセット CSS とクラスの間に置くためのものです。[Tailwind CSS と一緒に使う](../install.md#with-tailwind-css)に説明があります。

## サーバーコンポーネント {#server-components}

部品には `'use client'` が付いているので、サーバーコンポーネントからそのまま描けます。ダイアログはブラウザーの機能で開くので、自分でコードを書かなくても動きます。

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

## `'use client'` が要るもの {#what-needs-use-client}

関数は、サーバーコンポーネントからクライアントコンポーネントに渡せません。次のものは、`'use client'` で始まる自分のファイルに置いてください。

- `onClick` や `onChange` などを渡すもの
- `FormField` と `Tooltip`（子として関数を受け取るため）
- `useToast` や `useUi` などのフックを呼ぶもの

上のフォームも、次のように自分のファイル `app/invite-form.tsx` に置いています。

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

フォームが呼ぶ関数は `app/actions.ts` にあり、サーバーで動きます。

```ts nocheck
'use server';

export async function invite(form: FormData): Promise<string> {
  return String(form.get('email'));
}
```

## うまくいかないとき {#if-something-is-wrong}

- **「Functions cannot be passed directly to Client Components」と出る**: サーバーコンポーネントが `FormField` か `Tooltip` を描いているか、`onClick` を
  渡しています。その部分を `'use client'` の付いたファイルに移してください
- **ボタンの枠や余白がない**: `providers` を `globals.css` より先に import しているか、`@layer` の行がありません
- **ダークテーマで、ページが一瞬白くなる**: `<html>` に `data-najimu-theme` がありません。利用者がテーマを選べるようにするなら、選んだものをクッキーに保存します。
  [サーバーで描くページ](../theming.md#pages-drawn-on-a-server)を見てください

<!-- translated from: 1dcb2e8ab1ce -->
