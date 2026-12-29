# FAQ

## Which frameworks can I use?

React 19, Preact 11 and Hono 5, or later ([Install](./install.md)). For a page without any of them there are the
[small parts without a framework](./without-a-framework.md). Vue, Svelte and Angular are not supported.

## Do I need Bun?

No. Najimu is made with Bun, but npm, pnpm and Yarn install it too. Your bundler has to take the CSS that a package imports. When it cannot, see
[Pages without a bundler](./install.md#pages-without-a-bundler).

## Why does a component look like a plain button of the browser?

The styles are missing. With Hono, put `UiProvider` around the page. Otherwise see whether your bundler takes the CSS of packages
([Check that it works](./install.md#check-that-it-works)).

## Why does one package ignore my theme or language?

Its version is most likely another one than that of the rest. Then there are two `@najimu/core` in your app, and `UiProvider` reaches only one of
them. Give all `@najimu` packages the same version.

## Can I change the look?

Yes. Give `UiProvider` your colors, corners, spaces and fonts, in light and dark. Your own CSS wins over that of the components, without
`!important`. See [Theming](./theming.md), and the [sample apps](./samples.md), each in a look of its own.

## Can I use it in Next.js and in server components?

Yes. See [Next.js and server components](./install.md#nextjs-and-server-components) for the file that `UiProvider` needs.

## Which browsers does it support?

The latest Chrome, Edge, Firefox and Safari. [Browsers](./install.md#browsers) says from which version on, and what to do for older ones.

## Can I use it for a real product now?

Until 1.0, names and props can change between versions. Write the exact version into `package.json`, and read [Upgrading](./upgrading.md)
before you take the next one. An alpha is there to try what comes next.

## Does it send data anywhere?

Not to us: Najimu collects nothing. Some components load what you tell them to, such as a file to show or the tiles of a
[street map](./street-map.md#where-the-map-comes-from), from the address that you give.

## What may I do with it?

It is under the [MIT License](../LICENSE), so you can use it in commercial products too.

## How do I report a bug?

[Open an issue on GitHub](https://github.com/aozame-io/najimu/issues), in English or Japanese. Write the version, the framework and the browser.
