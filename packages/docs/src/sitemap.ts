/** The pages for search engines, each with the same page in the other languages. */
import type { Docs } from './config';

export type SitemapPage = {
  /** The key of the language. Undefined for the original. */
  code?: string | undefined;
  /** After the address of the site: `ja/forms`. */
  path: string;
  /** `2026-12-29` */
  updated?: string | undefined;
};

export function sitemapOf(docs: Docs, pages: readonly SitemapPage[]): string {
  const { url, original, translations } = docs;
  const languages = [
    { lang: original.lang, folder: '' },
    ...Object.entries(translations).map(([code, { lang }]) => ({ lang, folder: `${code}/` })),
  ];
  const urls = pages.map(({ code, path, updated }) => {
    const source = code === undefined ? path : path.slice(code.length + 1);
    const alternates = languages.map(
      ({ lang, folder }) =>
        `<xhtml:link rel="alternate" hreflang="${lang}" href="${url}${folder}${source}"/>`,
    );
    const changed = updated === undefined ? '' : `<lastmod>${updated}</lastmod>`;
    return `<url><loc>${url}${path}</loc>${changed}${alternates.join('')}</url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
}
