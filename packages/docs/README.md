# @najimu/docs

Makes a documentation site from a folder of Markdown, in the look of [Najimu](https://github.com/aozame-io/najimu/tree/main/packages/ui)
and in the theme of your project.

It is not on npm yet. The documentation of Najimu is the first site that is built with it. The build runs on
[Bun](https://bun.sh).

```ts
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
  theme: { accent: { light: '#4a4ac4', dark: '#a9a9f5' }, radius: 6 },
});
```

- `theme` takes the same as `tokens` of `UiProvider`. A color can have one value for each of light and dark.
- The table of contents comes from `docs/README.md`: every `##` heading is a section, and every link below it a page.
- `exclude` keeps pages out of the site. Links to them, and to files outside `docs/`, go to the `repository`.
- `folders` are what you build beside the pages, such as an example app. `resolveLink` sends any other link elsewhere.
- What a reader chooses is kept in `localStorage` under names made from `name`, so two sites on one domain do not mix.
  `storage` sets other names.

## License

MIT
