# Najimu in Preact

The components and the props are the same as in React, from `@najimu/ui/preact`. This page starts an app with [Vite](https://vite.dev):

```sh
bun create vite my-app --template preact-ts
cd my-app
bun add @najimu/ui
```

You need Preact 11 or later. `preact/compat` is not needed, and no setting of Vite has to change. We checked this page with Preact 11.3 and Vite 8.4.

## Set it up

Replace what is in `src/index.css`. The one of the template styles `h1`, `h2` and `#app` for its own start page, and [wins over the
components](../install.md#set-up-your-app):

```css
body {
  margin: 0;
  font: var(--najimu-text-m) / 1.45 var(--najimu-font);
  color: var(--najimu-text);
  background: var(--najimu-bg);
}
```

Then put `UiProvider` around the app, in `src/main.tsx`:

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

## The first screen

In `src/app.tsx`:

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

## What differs from React

- **Listen to typing with `onInput`.** In Preact, `onChange` waits until the user leaves the field
- **A form takes `onSubmit`**, with `event.preventDefault()`. A function in `action` is a feature of React
- The examples in this guide are in React. Take the components from `@najimu/ui/preact` and the hooks from `preact/hooks`
- **Draw a page with one `render()`.** In Preact, `useId` starts again with each of them, so two parts of a page, each with its own `render()`, get the same ids: a button then opens the `Popover` of the other. For another place on the page, use `createPortal` from `preact` inside the one

## If something is wrong

- **Buttons have no box, or no padding**: a reset or Tailwind wins over the components. See [With Tailwind CSS](../install.md#with-tailwind-css)
- **A page drawn only on a server has no styles**: nothing brings them there. See [Pages without a bundler](../install.md#pages-without-a-bundler)
