# Najimu in Hono

On the server, `hono/jsx` turns the components into HTML, and `UiProvider` writes their styles into the page. Many pages need no JavaScript in the browser at
all. This page uses Cloudflare Workers; the components are the same on Bun, Deno and Node.js.

```sh
bun create hono my-app --template cloudflare-workers
cd my-app
bun add @najimu/ui
```

You need Hono 5 or later. We checked this page with Hono 5.0 and Vite 8.4, on the Workers runtime on our own computer.

The template writes the pages in `src/index.ts`. For JSX, rename it to `src/index.tsx`, and its name in `cloudflare.config.ts` too. The `tsconfig.json` of the
template already has what JSX needs: `"jsx": "react-jsx"` and `"jsxImportSource": "hono/jsx"`.

## A page without JavaScript

What is around every page, in `src/page.tsx`:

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

And the pages, in `src/index.tsx`:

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

The form is sent and the dialog opens, both by the browser itself. The same goes for `Disclosure`, `Accordion` and links.

`UiProvider` writes the styles of all components into each page, about 190 KB, or 26 KB with gzip. With a strict Content-Security-Policy, give it the
nonce of your `style-src`: `<UiProvider nonce={nonce}>`.

## A part that needs JavaScript

Components with state, such as `ComboBox`, `Calendar` and `DatePicker`, run in the browser with `hono/jsx/dom`. The package `vite-ssr-components` finds the script
again after the build:

```sh
bun add -d vite-ssr-components
```

Add it to `vite.config.ts`:

```ts nocheck
import { cloudflare } from '@cloudflare/vite-plugin';
import { defineConfig } from 'vite';
import ssr from 'vite-ssr-components/plugin';

export default defineConfig({
  plugins: [cloudflare(), ssr()],
});
```

In `src/page.tsx`, load the script in the `<head>`, beside what is there:

```tsx nocheck
import { Script, ViteClient } from 'vite-ssr-components/hono';

<head>
  <ViteClient />
  <Script src="/src/client.tsx" />
</head>;
```

Leave a place for the part in the page, `<div id="day" />`, and fill it in `src/client.tsx`:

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

This is an app of its own, so it has a `UiProvider` of its own. With `page={false}` and no `theme`, it takes the theme of the page. For the types of the
browser, add `"DOM"` and `"DOM.Iterable"` to `lib` in `tsconfig.json`.

## What differs from React

- `hydrateRoot` of hono/jsx draws again what the server sent. A dialog that was opened, or text that was typed,
  before that is lost. Keep the interactive parts small, each with a root of its own
- A `Select` finds the option of its `value` or `defaultValue` among its own children. For an `<option>` that a component
  of yours draws, put `selected` on it
- Listen to typing with `onInput`, not `onChange`

## If something is wrong

- **The page has no styles**: `UiProvider` is not around it, or the Content-Security-Policy blocks them. Then give it the `nonce`
- **A `DatePicker` or a `ComboBox` does not open**: it is drawn only on the server. Draw it in the browser, as above
