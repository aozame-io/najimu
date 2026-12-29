# What is Najimu

Najimu is a set of accessible components for web apps in React, Preact and hono/jsx: buttons, forms, dialogs and tables, and also charts, maps, chat,
calls, video, and viewers for files. You add only the packages that you use.

The name is the Japanese word 馴染む (_najimu_), to fit in, to feel at home. The components take the colors, the typeface and the language of your app.

## How it works

- **One source for three frameworks.** `@najimu/ui/react`, `@najimu/ui/preact` and `@najimu/ui/hono` have the same components, the same props and the
  same look, so what you know of one is true in the others
- **Packages by use.** What every app needs is in `@najimu/ui`. Charts, maps, chat and the rest are [packages of their own](./install.md#packages), so an
  app without them carries none of it
- **No CSS to import.** Your bundler takes the styles of the components that you use, and no others. On a server, `UiProvider` writes them into the page
- **The browser does the work.** Dialogs, popovers and disclosures are the browser's own, so some of them work before the JavaScript of the page has loaded

## When something else is a better fit

- You want components without any style, to draw everything yourself. Najimu has a look of its own, which you can [change](./theming.md) but not leave out
- You use Vue, Svelte or Angular. Only the [small parts without a framework](./without-a-framework.md) work there
- You support browsers from before 2025; see [Browsers](./install.md#browsers)
- You need a stable API today. Until 1.0, names and props can still change between versions; [Upgrading](./upgrading.md) says what to rewrite

## Najimu and Soroe

Najimu grew out of the components made for the screens of [Soroe](https://aozame-io.github.io/soroe/), a component catalog. You can use
either without the other.

## Next

1. [Install it](./install.md) in your app
2. Look through the [components](./components/index.md), or open the [sample apps](./samples.md)
3. Let your [AI assistant](./ai.md) build with it
