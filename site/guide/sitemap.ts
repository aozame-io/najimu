/** 検索エンジンに渡すページの一覧。ほかの言語の同じページも並べる。 */
import { ENGLISH, LOCALES } from '../locales';
import { SITE } from '../meta';
import { sourcePath, type Page } from '../view/page';

export function sitemapOf(pages: readonly Pick<Page, 'code' | 'path' | 'updated'>[]): string {
  const languages = [
    { lang: ENGLISH.lang, folder: '' },
    ...Object.entries(LOCALES).map(([code, { lang }]) => ({ lang, folder: `${code}/` })),
  ];
  const urls = pages.map((page) => {
    const alternates = languages.map(
      ({ lang, folder }) =>
        `<xhtml:link rel="alternate" hreflang="${lang}" href="${SITE}${folder}${sourcePath(page)}"/>`,
    );
    const changed = page.updated === undefined ? '' : `<lastmod>${page.updated}</lastmod>`;
    return `<url><loc>${SITE}${page.path}</loc>${changed}${alternates.join('')}</url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
}
