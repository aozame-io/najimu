# Najimu in React

This page starts an app with [Vite](https://vite.dev). For Next.js and Astro, see [Next.js](./nextjs.md) and [Astro](./astro.md).

```sh
bun create vite my-app --template react-ts
cd my-app
bun add @najimu/ui
```

You need React 19 or later. No setting of Vite has to change. We checked this page with React 19.3 and Vite 8.4.

## Set it up

Replace what is in `src/index.css`. The one of the template styles `h1`, `h2` and `#root` for its own start page, and [wins over the
components](../install.md#set-up-your-app):

```css file=src/index.css
body {
  margin: 0;
  font: var(--najimu-text-m) / 1.45 var(--najimu-font);
  color: var(--najimu-text);
  background: var(--najimu-bg);
}
```

Then put `UiProvider` around the app. `Toasts` is for the short messages of `useToast`:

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

## The first screen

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

`bun dev` shows it. `App.css` and the pictures of the template can go.

## With a router

Give `navigate` to `UiProvider`, and the links in the components change the page without loading it anew. With React Router, the provider has
to be inside the router, as `useNavigate` works only there:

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

## If something is wrong

- **Buttons have no box, or no padding**: a reset or Tailwind wins over the components. See [With Tailwind CSS](../install.md#with-tailwind-css)
- **The page stays white in the dark theme**: the `body` rule above is missing
- **"useToast needs `<Toasts>` around the app"**: the component that calls `useToast` is not inside of `Toasts`. The one that draws `Toasts` cannot call it itself
