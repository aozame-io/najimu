# Claude artifacts and pages without a build step

Najimu also runs in a single HTML file, with no bundler and nothing to install. The page loads the components and Preact
from a CDN. That is the kind of page Claude writes as an artifact: a report, a dashboard or a small tool that looks like the
rest of your app.

For an app of your own, [install the package](./install.md) instead. A bundler then takes only the components you use.

## The page

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Orders</title>
    <link
      rel="stylesheet"
      href="https://cdn.jsdelivr.net/npm/@najimu/ui@0.2.1-alpha.11/styles.css"
    />
    <script type="importmap">
      {
        "imports": {
          "preact": "https://cdn.jsdelivr.net/npm/preact@11.3.0/dist/preact.mjs",
          "preact/hooks": "https://cdn.jsdelivr.net/npm/preact@11.3.0/hooks/dist/hooks.mjs",
          "preact/jsx-runtime": "https://cdn.jsdelivr.net/npm/preact@11.3.0/jsx-runtime/dist/jsxRuntime.mjs",
          "@najimu/core/preact": "https://cdn.jsdelivr.net/npm/@najimu/core@0.2.1-alpha.11/preact.server.js",
          "@najimu/core/preact/internal": "https://cdn.jsdelivr.net/npm/@najimu/core@0.2.1-alpha.11/preact.whole.js",
          "@najimu/ui/preact": "https://cdn.jsdelivr.net/npm/@najimu/ui@0.2.1-alpha.11/preact.server.js",
          "@najimu/icons/preact": "https://cdn.jsdelivr.net/npm/@najimu/icons@0.2.1-alpha.11/preact.js"
        }
      }
    </script>
    <style>
      body {
        margin: 0;
        font: var(--najimu-text-m) / 1.45 var(--najimu-font);
        color: var(--najimu-text);
        background: var(--najimu-bg);
      }
      main {
        max-width: 720px;
        margin: 0 auto;
        padding: var(--najimu-space-xl);
      }
    </style>
  </head>
  <body>
    <main id="app"></main>
    <script type="module">
      import { h, render } from 'preact';
      import { useState } from 'preact/hooks';
      import { Button, Heading, Notice, Stack, UiProvider } from '@najimu/ui/preact';
      import { CheckIcon } from '@najimu/icons/preact';

      function App() {
        const [saved, setSaved] = useState(false);
        return h(
          Stack,
          null,
          h(Heading, { level: 1 }, 'Orders'),
          h(
            Stack,
            { row: true },
            h(Button, { emphasis: 'strong', onClick: () => setSaved(true) }, h(CheckIcon), ' Save'),
          ),
          saved ? h(Notice, { tone: 'success' }, 'Everything is saved.') : null,
        );
      }

      render(
        h(UiProvider, { locale: 'en-US', theme: 'system' }, h(App)),
        document.querySelector('#app'),
      );
    </script>
  </body>
</html>
```

What differs from an app with a bundler:

- **The stylesheet is yours to link.** `styles.css` has the styles of all components and the `--najimu-` variables. Without it the
  components look like plain HTML
- **Write the versions out.** `@najimu/ui@0.2.1-alpha.11`, not `@najimu/ui` or `@latest`: until 1.0, props can change between versions, and
  a page nobody builds again should keep working. The newest version is on [npm](https://www.npmjs.com/package/@najimu/ui).
  All `@najimu` packages have the same version numbers
- **`h()` instead of JSX.** JSX needs a build step. `h(Button, { emphasis: 'strong' }, 'Save')` is what
  `<Button emphasis="strong">Save</Button>` becomes. A component that takes a function as its child gets one the same way:
  `h(FormField, { label: 'Name' }, (control) => h(TextField, { ...control, name: 'name' }))`
- **All components come at once**, about 140 KB of script and 21 KB of styles over the network, and Preact with 5 KB more.
  Leave `@najimu/icons` out of the import map when the page draws no icons of its own

### More packages

The page above has `@najimu/ui`. For a component of [another package](./install.md#packages), such as the chat, add these two lines
to the import map, and link the stylesheet of the package below that of `@najimu/ui`:

```json
"@najimu/ui/preact/internal": "https://cdn.jsdelivr.net/npm/@najimu/ui@VERSION/preact.whole.js",
"@najimu/chat/preact": "https://cdn.jsdelivr.net/npm/@najimu/chat@VERSION/preact.server.js",
```

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@najimu/chat@VERSION/styles.css" />
```

### The typeface

Without more, the text is in the font of the device. The typeface of Najimu is a stylesheet of `@najimu/theme`, and the
fonts come from the same CDN. For Japanese text, add Noto Sans JP from Google Fonts: `--najimu-font` already names it.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@najimu/theme@VERSION/fonts.css" />
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400..700&display=swap"
/>
```

Write the version of the page in place of `VERSION`.

Everything else is as in the rest of this guide: the same components, props, [themes](./theming.md) and
[languages](./languages.md). Listen to typing with `onInput`, as always in Preact.

## Claude artifacts

Claude can publish a page like the one above as an artifact. An artifact may load scripts, stylesheets and fonts from
`cdn.jsdelivr.net`, and fonts from Google Fonts, so the page needs no change. Three things are particular to artifacts:

- **The theme of the viewer.** The viewer writes `data-theme="light"` or `data-theme="dark"` on `<html>`, or nothing when
  the device decides. Give it to the provider: `theme: document.documentElement.dataset.theme ?? 'system'`
- **Nowhere to send a form.** Handle `onSubmit` in the page, with `event.preventDefault()`
- **No requests to other hosts.** Put the data the page shows into the page

### In a Claude Doc

A Claude Doc keeps its own look: its text and charts cannot take the components or the colors of Najimu. Write the text in the
Doc, build the part that moves (a table to sort, a form, a dashboard) as an artifact with Najimu, and show it in the Doc. The
link of the artifact goes alone in a paragraph, with `live=1`:

```md
[Orders this week](https://claude.ai/artifact/…?live=1)
```

The artifact then runs in the Doc, below the link. Safari, iPhones, iPads and exported files show only the link. Everyone who
reads the Doc needs access to the artifact, too.

### Tell Claude to use it

Claude does not know Najimu by itself. Put this into your request, your project instructions or a skill:

```md
Build this page with Najimu (@najimu/ui), in one HTML file without a build step.

- Start from the page in https://github.com/aozame-io/najimu/blob/main/docs/artifacts.md: the same
  stylesheet links (styles and typeface) and import map, with exact versions, and Preact's `h()`
  instead of JSX.
- Every component has a page with examples and a table of its props. They are listed in
  https://aozame-io.github.io/najimu/alpha/llms.txt. Before using one, read
  https://aozame-io.github.io/najimu/alpha/parts/{name}.md, and use no prop that is not in it.
- Use the components for everything they cover (layout with Stack, Grid and Card; Heading; Button;
  FormField with TextField, Select, Switch; DataTable; Tabs; Dialog; Notice; Stat; Badge) and write
  no CSS for them. For what is left, use the `--najimu-` variables: no colors or sizes of your own.
- One UiProvider around everything. Its theme is
  `document.documentElement.dataset.theme ?? 'system'`.
```

## What does not work this way

- **React.** The page above is for Preact, which is small and comes as plain files for the browser. Use React with a bundler
- **Offline.** The page needs the CDN each time it opens
- **Types.** Nothing checks the props you write. A wrong prop is ignored without an error
