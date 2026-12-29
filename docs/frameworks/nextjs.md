# Najimu in Next.js

```sh
bun create next-app my-app
cd my-app
bun add @najimu/ui
```

This page is for the App Router. No setting in `next.config.ts` has to change. We checked it with Next.js 16.5 and Turbopack.

## Set it up

`UiProvider` gets a file of its own, `app/providers.tsx`, that starts with `'use client'`, because `navigate` is a function. With it, the links in the components change the
page without loading it anew:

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

Put it into the root layout, `app/layout.tsx`. Import your CSS **before** the providers, and write the theme on `<html>` too, so that the first paint is
already right:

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

`create-next-app` sets up Tailwind CSS, unless you choose otherwise. Then `app/globals.css` is this. Without Tailwind, leave out the first two lines:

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

The first line puts the components between the reset of Tailwind and its classes; see [With Tailwind CSS](../install.md#with-tailwind-css).

## Server components

The components say `'use client'` themselves, so a server component can draw them directly. A dialog opens there without any code of yours, as the browser
does it:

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

## What needs `'use client'`

Functions cannot go from a server component to a client one. Put into a file of your own that starts with `'use client'`:

- everything with `onClick`, `onChange` and the like
- `FormField` and `Tooltip`, as they take a function as their child
- everything that calls a hook, such as `useToast` or `useUi`

So the form is such a file, `app/invite-form.tsx`:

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

What it calls runs on the server, in `app/actions.ts`:

```ts nocheck
'use server';

export async function invite(form: FormData): Promise<string> {
  return String(form.get('email'));
}
```

## If something is wrong

- **"Functions cannot be passed directly to Client Components"**: a server component draws a `FormField` or a `Tooltip`, or gives an `onClick`.
  Move that part into a file with `'use client'`
- **Buttons have no box, or no padding**: `providers` is imported before `globals.css`, or the `@layer` line is missing
- **The page is white for a moment in the dark theme**: `data-najimu-theme` is missing on `<html>`. If people can choose the theme, save it in a cookie; see
  [Pages drawn on a server](../theming.md#pages-drawn-on-a-server)
