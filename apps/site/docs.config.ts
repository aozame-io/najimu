/** Najimu のガイドの設定。ガイドを作る仕組みは packages/docs にある。 */
import { resolve } from 'node:path';

import { defineDocs } from '@najimu/docs';

import { drawHome } from './guide/home';
import { PREVIEW_STYLES } from './guide/previews';
import { drawTiles } from './guide/tiles';
import { expandProps } from './llms';
import { ENGLISH, LOCALES } from './locales';
import { FAVICON, LOGO_PATH } from './logo';
import { APPS_DIR, CATALOG_DIR, FONT_CSS, REPO, SITE } from './meta';
import { partsWith } from './parts';
import { SYNONYMS } from './synonyms';
import { withUi } from './ui/markdown';
import { describeUi, type Described } from './ui/props';
import { createTypeNotes, readPages } from './ui/typeNotes';

/** ガイドのページと別に作るもの（scripts/site/site.ts、.github/workflows/site.yml） */
const FOLDERS = [CATALOG_DIR, APPS_DIR];

/** 言語ごとの、上のバーの言葉 */
const nav = (of: (words: typeof ENGLISH.nav) => string): Record<string, string> =>
  Object.fromEntries(
    Object.entries({ en: ENGLISH, ...LOCALES }).map(([code, words]) => [code, of(words.nav)]),
  );

// 型を読むのに 1 秒ほどかかるので、表のあるページまで待つ
let described: ReadonlyMap<string, Described> | undefined;
const describe = (): ReadonlyMap<string, Described> => (described ??= describeUi());

const TYPES = createTypeNotes(
  describe,
  await readPages(resolve(import.meta.dirname, '../../docs')),
);

/** 部品の絵のあるページ */
const WITH_TILES = ['index.md', 'components/index.md'];

export default defineDocs({
  name: 'Najimu',
  url: SITE,
  repository: REPO,
  package: '@najimu/ui',
  languages: { en: ENGLISH, ...LOCALES },
  footer: {
    en: 'Released under the MIT License.',
    ja: 'MIT ライセンスで公開しています。',
    zh: '基于 MIT 许可证发布。',
  },
  // 開発者向けのページ（日本語）
  exclude: ['RELEASE.md', '_translations.md'],
  folders: FOLDERS,
  // カタログとサンプルアプリは、絶対 URL で書いてある。手元の preview でもそのまま開けるように、同じサイトの中へ
  resolveLink: (_, href) =>
    FOLDERS.some((dir) => href.startsWith(`${SITE}${dir}/`))
      ? `/${href.slice(SITE.length)}`
      : undefined,
  nav: [
    { text: nav(({ guide }) => guide), link: 'introduction.md' },
    { text: nav(({ components }) => components), link: 'components/index.md' },
    { text: nav(({ icons }) => icons), link: 'icons.md' },
    {
      text: nav(({ samples }) => samples),
      link: {
        en: `/${APPS_DIR}/`,
        ...Object.fromEntries(
          Object.keys(LOCALES).map((code) => [code, `/${APPS_DIR}/?lang=${code}`]),
        ),
      },
    },
    { text: nav(({ catalog }) => catalog), link: `/${CATALOG_DIR}/` },
  ],
  logo: `<svg viewBox="0 0 64 64" fill="currentColor"><path d="${LOGO_PATH}"/></svg>`,
  icon: FAVICON,
  // 色は、動く見本（apps/site/ui/examples.ts）も同じファイルを読む
  styles: [
    './apps/site/view/colors.css',
    './apps/site/view/guide.css',
    { file: PREVIEW_STYLES, pages: WITH_TILES },
    { file: './apps/site/view/pictures.css', pages: WITH_TILES },
  ],
  // 日本語の書体。scripts/site/site.ts がビルドの最後に作る（site:dev には無く、端末のフォントになる）
  head: ({ base }) => [`<link rel="stylesheet" href="${base}${FONT_CSS}">`],
  pages: { index: drawHome },
  blocks: {
    ComponentTiles: drawTiles,
    IconList: './apps/site/view/iconList.tsx',
    LiveExample: './apps/site/view/liveExample.tsx',
    Stage: './apps/site/view/stage.tsx',
  },
  wide: ['components/index.md'],
  // 友だちに聞くような文でも見つかる。知らせのページは、どの文にも少しずつ近いので出さない
  search: { synonyms: SYNONYMS, meaning: { exclude: ['whats-new.md', 'upgrading.md'] } },
  parts: partsWith(describe),
  expand: (markdown, page) =>
    page.for === 'ai'
      ? expandProps(describe, page.file, TYPES)(markdown)
      : withUi(page.file, markdown, describe, TYPES),
  out: 'apps/site/.build/dist',
  // 前から来ている人の選んだものが、そのまま残るように。明暗は、前の版のサイト（VitePress）と同じ
  storage: {
    language: 'najimu-site-language',
    theme: 'vitepress-theme-appearance',
    layout: 'najimu-guide',
  },
});
