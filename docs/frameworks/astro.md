# Najimu in Astro

Astro draws the components of React or Preact. This page uses React; for Preact, see [the end](#with-preact).

```sh
bun create astro my-app
cd my-app
bun astro add react
bun add @najimu/ui
```

We checked this page with Astro 7.5, with pages made at build time.

## Static parts and islands

A component in an `.astro` file is plain HTML in the page, and needs no JavaScript: a `Heading`, a `Badge`, also a `Dialog` that a button opens. What answers to
the user, such as a form with `useToast`, is an island: a component of your own with `client:load`, `client:idle` or `client:visible`.

**Each island is an app of its own.** What `UiProvider` hands down does not reach from the page into an island, nor from one island into another. So each of them
gets its own, and the theme is in the one place that all of them see: the `<html>` element. Make the provider once, in `src/components/Island.tsx`:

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

With `page={false}` and no `theme`, the parts take the theme that is on `<html>`. Your own `tokens` and `words` go here too, so that all islands have the
same.

## The layout

`src/layouts/Layout.astro` writes the theme on `<html>`:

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

The script is only for pages where people can [choose the theme](#choose-the-theme). `ClientRouter` is optional. It writes `<html>` anew on each page, so the
script sets the theme again after that.

`src/styles/global.css` colors the page:

```css
body {
  margin: 0;
  font: var(--najimu-text-m) / 1.45 var(--najimu-font);
  color: var(--najimu-text);
  background: var(--najimu-bg);
}
```

## The first page

An island, `src/components/InviteForm.tsx`. The hook is in a component inside of `Island`, as `useToast` looks for the `Toasts` around it:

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

And the page, `src/pages/index.astro`. Here `Island` has no `client:`, so it only gives the static parts their language:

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

## Choose the theme

`setTheme` of `useUi` changes only the island it is in. So a switch for the whole page writes to `<html>`, in `src/components/ThemeSwitch.tsx`:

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

## What does not work

- **A `FormField` or a `Tooltip` directly in an `.astro` file.** They take a function as their child, which Astro does not hand on. The build stops with
  "children is not a function". Put them into a `.tsx` file
- **`onClick` in an `.astro` file.** Astro does not send functions to the browser, and says nothing: the button just does nothing
- **Toasts of two islands in one stack.** Each island has its own `Toasts`, so two at the same time can lie on each other. Put what belongs together
  into one island

## Version 0.2.0-alpha.5 and earlier

These versions need one setting. In `astro.config.mjs`, let Vite read the packages of Najimu:

```js nocheck
import react from '@astrojs/react';
import { defineConfig } from 'astro/config';

export default defineConfig({
  integrations: [react()],
  vite: { resolve: { noExternal: [/^@najimu\//] } },
});
```

**Without it, some styles are missing after `astro build`**, though `astro dev` looks right: Astro leaves the packages to Node.js then, and the styles of the
components that are in no island get lost.

## With Preact

Use `bun astro add preact`. Import the components from `@najimu/ui/preact`, and the hooks from `preact/hooks`.
A form takes `onSubmit` instead of a function in `action`. The rest of this page stays the same.
