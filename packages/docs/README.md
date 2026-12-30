# @najimu/docs

Makes a documentation site from a folder of Markdown, in the look of [Najimu](https://github.com/aozame-io/najimu/tree/main/packages/ui)
and in the theme of your project. One config file is enough. The site is static: search, light and dark, several
languages, a copy of every page as Markdown and `llms.txt` are part of it.

It runs on [Bun](https://bun.sh) 1.5 or later.

```sh
bun add --dev @najimu/docs preact
```

```ts
// docs.config.ts
import { defineDocs } from '@najimu/docs';

export default defineDocs({
  name: 'Example',
  url: 'https://example.com/docs/',
  repository: 'https://github.com/example/example',
  // The first language is the original, in docs/ itself. The others are in docs/<key>/
  languages: {
    en: { label: 'English', lang: 'en', description: 'What Example is.' },
    ja: { label: '日本語', lang: 'ja', description: 'Example の説明。' },
  },
  logo: './logo.svg',
  theme: { accent: { light: '#4a4ac4', dark: '#a9a9f5' }, radius: 6 },
  nav: [
    { text: { en: 'Guide', ja: 'ガイド' }, link: 'install.md' },
    { text: 'Blog', link: 'https://example.com/blog' },
  ],
});
```

```sh
bunx najimu-docs dev      # opens the pages while you write
bunx najimu-docs build    # writes the site to dist/
bunx najimu-docs preview  # opens what was built
```

`--config` names another config file, and `--port` another port. A dead link, or a page that is not in the table of
contents, stops the build.

## Pages

- The table of contents comes from `docs/README.md`: every `##` heading is a section, and every link below it a page.
- `docs/index.md` is the top page. `hero` and `features` between its `---` are drawn as in VitePress.
- A page without a translation shows the original and says so.
- `::: info`, `tip`, `warning`, `danger` and `details` make boxes. The alerts of GitHub (`> [!WARNING]`) are boxes too. `## Heading {#id}` sets an id.
- A picture or a video goes by its path beside the page (`![A window](../images/window.png)`). Only the ones in use are copied.
- What only GitHub should show goes into an element whose class ends in `github-only`.

## Config

What it looks like:

|                         |                                                                                             |
| ----------------------- | ------------------------------------------------------------------------------------------- |
| `theme`                 | The same as `tokens` of `UiProvider`. A color can have one value for each of light and dark |
| `logo`, `icon`          | An SVG or PNG file, or `<svg …>` itself. `fill="currentColor"` follows the theme            |
| `nav`                   | The bar on top: a page (`install.md`), a place on the site (`/demo/`) or an address         |
| `links`, `package`      | Below the menu of pages, beside the link to `repository`. `package` is the name on npm      |
| `footer`                | At the end of every page                                                                    |
| `image`                 | The picture for links to the site in chats: a PNG, JPEG or WebP file, or an address         |
| `languages.<key>.words` | Other words for the frame, such as `search`. English, Japanese and Chinese are there        |
| `wide`                  | Pages with a wider text, as globs                                                           |
| `styles`, `head`        | CSS files and HTML for `<head>`, for what `theme` cannot say                                |

What is on it:

|                 |                                                                                           |
| --------------- | ----------------------------------------------------------------------------------------- |
| `docs`, `out`   | The folders of the pages and of the site. `docs` and `dist` by default                    |
| `exclude`       | Pages that stay out. Links to them, and to files outside `docs`, go to the `repository`   |
| `folders`       | What you build beside the pages, such as an example app                                   |
| `resolveLink`   | Sends a link elsewhere                                                                    |
| `expand`        | Changes the Markdown of a page first, for marks of your own                               |
| `parts`         | Names that each get a short Markdown for an AI. See [For an AI](#for-an-ai)               |
| `codeLanguages` | Languages of code that only your components use. The ones in the pages are found          |
| `isOutdated`    | Whether a translation is behind. By default a mark that `stamp` writes tells              |
| `install`       | The command on the pages of a prerelease. `bun add {package}@{tag}` by default            |
| `storage`       | The names in `localStorage`. They come from `name`, so two sites on one domain do not mix |

## Several guides

A repository with several packages can have a guide for each of them on one site:

```ts
defineDocs({
  // …
  nav: [
    { text: 'PWA', link: 'pwa/index.md' },
    { text: 'WebView', link: 'webview/index.md' },
  ],
  guides: {
    pwa: {
      name: '@example/pwa',
      description: { en: 'Pages that open without a network.', ja: '圏外でも開くページ。' },
      package: '@example/pwa',
      nav: [{ text: 'Guide', link: 'pwa/install.md' }],
    },
    webview: { name: '@example/webview', description: 'A page in a window of its own.' },
  },
});
```

- The key is a folder in `docs`. It has its own table of contents (`docs/pwa/README.md`, and `docs/ja/pwa/README.md`), its own top page
  (`docs/pwa/index.md`) and its own `/pwa/llms.txt`.
- The name, the description, the bar on top and the link to npm change with the guide. What a guide leaves out is that of the site.
- The search shows the pages of the open guide first, then those of the others.

## Your own components

```ts
defineDocs({
  // …
  pages: { index: './site/Home.tsx' },
  blocks: {
    Gallery: './site/Gallery.tsx',
    Version: ({ language }) => `<p lang="${language}">1.2.3</p>`,
  },
  search: { more: './site/more.ts' },
});
```

- `blocks` are for the text of a page: `<Gallery group="forms" />` on a line of its own.
- `pages` replace a whole page, by the name of its file without `.md`.
- A file is a Preact component, its default export. It is drawn while building and runs in the browser too. A function
  gives HTML while building, and no script of it is sent.
- `search.more` is a file whose default export, a `SearchMore`, finds more rows for the search.
  Its rows come below those of the pages. For pages that fit a question, see [Search by meaning](#search-by-meaning).

They get `language`, `base` and `path`, and what the Markdown gives them. The types are `BlockProps`, `PageProps`,
`StaticBlock` and `StaticPage`.

## For an AI

`llms.txt` lists the pages for an AI, and every page is there as Markdown too. What stands behind a link in the table of contents tells it what the
page is about:

```md
- [Data](./data.md): Tables that sort and filter, trees, boards
```

Where the pages explain things by their names, such as the components or the functions of a package, give those names:

```ts
defineDocs({
  // …
  parts: { names: ['Button', 'useToast'], exclude: ['whats-new.md'] },
});
```

- `llms.txt` then has the names of each page, and each name has a short Markdown of its own, `/parts/Button.md`: the sections about it, without the
  rest of a long page.
- The sections are those of the page that has the name most, and what is said in the text counts more than the code. Where your pages have a mark of
  their own, `isAbout: (name, markdown) => …` finds them by it. `markdown` is what stands between two headings.
- `write: (name, markdown) => …` changes that Markdown, for example to say first how the name is imported.
- A name that is on no page stops the build. `exclude` is for pages that only mention them, such as news.

An app that installs your package can have the guide of its own version, for an AI that is not online. `guideTexts` gives the same Markdown in the
original language, with links from file to file, to write into the package:

```ts
import { guideTexts } from '@najimu/docs';

const texts = await guideTexts(docs, { version: '1.2.0', url: 'https://example.com/' });
await Promise.all(Array.from(texts, ([file, text]) => Bun.write(`dist/docs/${file}`, text)));
```

It has `llms.txt` with the names, and the pages. `url` is where this version is online: links to what is not a page lead there.

## Other words for the search

The search finds the words of your pages. Readers often type another name, such as that of the same thing in another library:

```ts
defineDocs({
  // …
  search: { synonyms: { 'components#a-dialog': ['modal', 'popup'] } },
});
```

The key is the address of a page or a heading in the original language, and the words count in every language as the heading does. An address that is
not there stops the build.

## Search by meaning

The search finds the words that were typed. With `search.meaning` it also understands a sentence: "how do I show a friend
what changed" finds the page about comparing, whatever words that has, and in any language of the site.

```sh
bun add --dev onnxruntime-web
```

```ts
defineDocs({
  // …
  search: { meaning: { exclude: ['whats-new.md'] } }, // or `meaning: true`
});
```

- Up to three pages come above the others when the reader types a sentence. A few words, and words that are in a heading,
  bring the same as before. Of the pages near in meaning, those that also have the words come a little earlier.
- The first row is ready for Enter. Pages that come up to three seconds after the other rows take that place too, and Enter
  then waits for a moment, so that nobody opens a page they have not seen. The choice stays on the row it was on where the
  reader has moved the pointer, scrolled or used the arrow keys, and where the pages come later still, as while the model
  loads for the first time.
- `languages: ['en', 'ja']` has it only for readers of those, such as where it finds no more than the words do.
- It all happens in the reader's browser, and nothing they type is sent. The first question that needs it loads about
  18 MB in the background, once. A browser that saves data, or has a very slow line, does not load it.
- `exclude` keeps out pages that are a little near to everything, such as news.
- The build gets the model (25 MB) from GitHub, checks it, and keeps it in `node_modules/.cache/najimu-docs`. Reading the
  pages takes about half a minute for 80 pages in three languages. `najimu-docs dev` has only the usual search.
- It works best in English, Japanese and Chinese: the model knows few words of other languages.

The model is [bekko-embedding-v1-a8m](https://huggingface.co/hotchpotch/bekko-embedding-v1-a8m) by hotchpotch, made smaller,
and runs with [ONNX Runtime Web](https://github.com/microsoft/onnxruntime), Copyright (c) Microsoft Corporation. Both are under
the MIT License, and the site has their notice in `search/licenses.txt`.

## Several versions

`channels` keeps the pages of the release, the prerelease and the main branch side by side, and the pages tell which
one they are. `buildDocs(docs, { channel })` builds one of them from a script. Without them there is one version.

## Moving from VitePress

1. Add the packages and write `docs.config.ts` as above. The table says where each part of the old config goes.
2. Give `docs/README.md` a `##` heading for every section of the menu, with a link to each of its pages. It replaces `sidebar`, and GitHub shows
   it too. Every language has its own, such as `docs/ja/README.md`.
3. Run `bunx najimu-docs build`. It stops at links that lead nowhere, and at pages that are not in the table of contents.
4. In CI, take the place of `vitepress build site` with `bunx najimu-docs build`, and upload `dist` instead of `.vitepress/dist` to GitHub Pages.
   The checkout needs `fetch-depth: 0`, for the days when the pages were changed.
5. Take out `vitepress`, `vue` and the folder `.vitepress`.

The addresses of the pages stay the same: `docs/pwa/offline.md` is at `/pwa/offline`.

| VitePress                                    | Here                                                                    |
| -------------------------------------------- | ----------------------------------------------------------------------- |
| `title`, `description`, `lang`               | `name`, and `description` and `lang` of each of the `languages`         |
| `base`, `sitemap.hostname`                   | `url`                                                                   |
| `srcDir`, `srcExclude`, `outDir`             | `docs`, `exclude`, `out`                                                |
| `locales`, and the words of `themeConfig`    | `languages`, with `words`                                               |
| `themeConfig.nav`                            | `nav`                                                                   |
| `themeConfig.sidebar`                        | The headings and links of `docs/README.md`                              |
| A `sidebar` or `nav` for each folder         | `guides`                                                                |
| `themeConfig.socialLinks`                    | `repository`, `package`, `links`                                        |
| `themeConfig.footer`                         | `footer`                                                                |
| `themeConfig.search`                         | Nothing to write. It finds Japanese and Chinese words too               |
| `head`, `transformHead`                      | `head`. The canonical address and the tags for links in chats are there |
| CSS variables of `style.css`                 | `theme`                                                                 |
| Components of Vue in the theme, or in a page | Components of Preact in `blocks` and `pages`                            |
| A plugin of `markdown-it`                    | `expand`, which changes the Markdown before it is read                  |
| `rewrites`, `ignoreDeadLinks`                | `resolveLink`                                                           |

What is not here: `<script setup>` and `{{ }}` in a page, code groups, line highlights in code, and pages that a script makes up (`[name].md`).

A step of your own, such as pages that send old addresses on, goes after the build and writes into `dist`: the build empties that folder first.

## License

MIT
