import config from '@aozame/dev-tools/markdownlint';

export default {
  globs: ['**/*.md'],
  gitignore: true,
  config,
  // カタログの部品の説明の訳。部品ごとの見出し（`##`）だけが並ぶ
  overrides: [
    {
      filter: ['packages/catalog/texts/*.md'],
      combine: 'merge',
      config: { 'first-line-heading': false },
    },
  ],
};
