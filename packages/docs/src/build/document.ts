/** The HTML of a page: its `<head>`, what was drawn, and the values the browser reads. */
import { localized, type Docs, type PageInfo } from '../config';
import { firstLanguageScript } from '../firstLanguage';
import { escapeHtml } from '../html';
import { themeCss } from '../theme';
import { DATA, NOT_FOUND, ROOT, type Page } from '../view/page';
import { themeScript } from '../view/theme';

/** The files a page loads, from the path of the build. */
export type PageAssets = {
  script: string;
  styles: readonly string[];
  font: string | undefined;
  /** The picture for links, by the key of the language. */
  images: Readonly<Record<string, string>>;
  /** An address of its own. */
  icon: string | undefined;
};

/** Instead of a `Page` for an address without one. */
export type Missing = { base: string; title: string };

type Attributes = Record<string, string>;
const tag = (name: string, attributes: Attributes): string =>
  `<${name}${Object.entries(attributes)
    .map(([key, value]) => (value === '' ? ` ${key}` : ` ${key}="${escapeHtml(value)}"`))
    .join('')}>`;

/** Text inside of a `<script>`, which must not end it. */
const inScript = (json: string): string => json.replaceAll('<', String.raw`\u003c`);

/** The address of something on the site from everywhere. A whole one stays. */
const from = (docs: Docs, base: string, path: string): string =>
  URL.canParse(path) ? path : docs.url + base.slice(docs.base.length) + path;

/** The one address of a page. */
function addresses(docs: Docs, page: Page): string[] {
  const href = from(docs, page.base, page.path);
  return [
    tag('link', { rel: 'canonical', href }),
    tag('meta', { property: 'og:url', content: href }),
  ];
}

export function documentOf(
  docs: Docs,
  page: Page | Missing,
  body: string,
  assets: PageAssets,
  description?: string,
): string {
  const { base, title } = page;
  const isPage = 'path' in page;
  const code = isPage ? page.code : undefined;
  const language = (code === undefined ? undefined : docs.translations[code]) ?? docs.original;
  // Only the root is for search engines: the other channels have the same pages
  const isHidden = !isPage || base !== docs.base;
  const guide = isPage && page.guide !== undefined ? docs.guides[page.guide] : undefined;
  const { name } = guide ?? docs;
  const summary =
    guide === undefined
      ? language.description
      : localized(guide.description, code ?? docs.code, docs.code);
  const theme = themeCss(docs);
  const info: PageInfo = { base, path: isPage ? page.path : '', language: code ?? docs.code };
  // What the project writes itself takes the place of what is made here
  const own = docs.head(info);
  const has = (what: string): boolean => own.some((html) => html.includes(what));
  const image = has('og:image') ? undefined : assets.images[info.language];
  const hasImage = image !== undefined || has('og:image');
  const sheet = (path: string): string => tag('link', { rel: 'stylesheet', href: base + path });
  const head = [
    '<meta charset="utf-8">',
    // `viewport-fit=cover`: the components keep out of the notch of a phone themselves
    tag('meta', {
      name: 'viewport',
      content: 'width=device-width, initial-scale=1, viewport-fit=cover',
    }),
    `<title>${escapeHtml(title === name ? title : `${title} | ${name}`)}</title>`,
    tag('meta', { name: 'description', content: description ?? summary }),
    // Before anything is drawn: the chosen theme, and the language of a new reader
    `<script>${themeScript(docs.storage.theme)}</script>`,
    ...(isPage && code === undefined && Object.keys(docs.translations).length > 0
      ? [`<script>${firstLanguageScript(docs, base)}</script>`]
      : []),
    ...assets.styles.map(sheet),
    ...(theme === '' ? [] : [`<style>${theme}</style>`]),
    ...(assets.font === undefined
      ? []
      : [
          tag('link', {
            rel: 'preload',
            href: base + assets.font,
            as: 'font',
            type: 'font/woff2',
            crossorigin: '',
          }),
        ]),
    `${tag('script', { type: 'module', src: base + assets.script })}</script>`,
    '<noscript><style>.g-script{display:none!important}</style></noscript>',
    ...(assets.icon === undefined ? [] : [tag('link', { rel: 'icon', href: assets.icon })]),
    ...(isHidden ? [tag('meta', { name: 'robots', content: 'noindex' })] : []),
    tag('meta', { property: 'og:type', content: 'website' }),
    tag('meta', { property: 'og:site_name', content: docs.name }),
    tag('meta', { property: 'og:title', content: title }),
    ...(image === undefined
      ? []
      : [tag('meta', { property: 'og:image', content: from(docs, base, image) })]),
    ...(has('twitter:card')
      ? []
      : [
          tag('meta', {
            name: 'twitter:card',
            content: hasImage ? 'summary_large_image' : 'summary',
          }),
        ]),
    ...(isPage ? addresses(docs, page) : []),
    ...own,
  ];
  const data = isPage
    ? `<script type="application/json" id="${DATA}">${inScript(JSON.stringify(page))}</script>`
    : '';
  const missing = isPage
    ? ''
    : ` data-${NOT_FOUND.replaceAll(/[A-Z]/gu, (c) => `-${c.toLowerCase()}`)}="${base}"`;
  return `<!doctype html>
<html lang="${language.lang}" data-najimu-theme="system">
<head>
${head.join('\n')}
</head>
<body${missing}>
<div id="${ROOT}">${body}</div>
${data}
</body>
</html>
`;
}
