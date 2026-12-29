import { defineDocs } from '@najimu/docs';

export default defineDocs({
  name: 'Kura',
  url: 'https://example.com/kura/',
  repository: 'https://github.com/example/kura',
  package: '@example/kura',
  logo: './logo.svg',
  languages: {
    en: { label: 'English', lang: 'en', description: 'A catalog for parts.' },
    ja: {
      label: '日本語',
      lang: 'ja',
      description: '部品のカタログ。',
      words: { search: 'さがす' },
    },
  },
  theme: {
    bg: { light: '#edf0f5', dark: '#12151c' },
    surface: { light: '#f6f7f9', dark: '#1b1f28' },
    accent: { light: '#4a4ac4', dark: '#a9a9f5' },
    radius: 4,
  },
  nav: [
    { text: { en: 'Guide', ja: 'ガイド' }, link: 'install.md' },
    { text: { en: 'Writing', ja: '書く' }, link: 'writing/index.md' },
    { text: 'Demo', link: '/demo/' },
  ],
  links: [{ text: 'Blog', href: 'https://example.com/blog' }],
  footer: { en: 'Free to use.', ja: '自由に使えます。' },
  folders: ['demo'],
  exclude: ['PLAN.md'],
  styles: ['./extra.css'],
  head: ({ base }) => [`<link rel="stylesheet" href="${base}more.css">`],
  blocks: {
    Counter: './parts/Counter.tsx',
    Version: ({ language }) => `<p class="version" lang="${language}">1.2.3</p>`,
  },
});
