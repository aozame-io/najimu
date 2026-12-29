/** Najimu のガイドの設定。ガイドを作る仕組みは packages/docs にある。 */
import { defineDocs } from '@najimu/docs';

import { ENGLISH, LOCALES } from './locales';
import { APPS_DIR, CATALOG_DIR, LANGUAGE_KEY, REPO, SITE } from './meta';
import { THEME_KEY } from './view/page';

/** ガイドのページと別に作るもの（scripts/site.ts、.github/workflows/site.yml） */
const FOLDERS = [CATALOG_DIR, APPS_DIR];

export default defineDocs({
  name: 'Najimu',
  url: SITE,
  repository: REPO,
  languages: { en: ENGLISH, ...LOCALES },
  // 開発者向けのページ（日本語）
  exclude: ['RELEASE.md', '_translations.md'],
  folders: FOLDERS,
  // カタログとサンプルアプリは、絶対 URL で書いてある。手元の preview でもそのまま開けるように、同じサイトの中へ
  resolveLink: (_, href) =>
    FOLDERS.some((dir) => href.startsWith(`${SITE}${dir}/`))
      ? `/${href.slice(SITE.length)}`
      : undefined,
  // 前から来ている人の選んだものが、そのまま残るように
  storage: { language: LANGUAGE_KEY, theme: THEME_KEY },
});
