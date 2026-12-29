/** The config as the pages read it, with its files. */
import { extname, resolve } from 'node:path';

import { localized, type Docs } from '../config';
import { escapeHtml } from '../html';
import type { Place, Site, SiteLanguage } from '../view/site';
import { pathOf } from './markdown';

const TYPES: Readonly<Record<string, string>> = { '.svg': 'image/svg+xml', '.png': 'image/png' };

/** An image as an address of its own. It can be one already. */
async function dataUrl(root: string, file: string): Promise<string> {
  if (/^(?:data|https):/u.test(file)) return file;
  const type = TYPES[extname(file)];
  if (type === undefined) throw new Error(`${file} must be an .svg or a .png`);
  const bytes = await Bun.file(resolve(root, file)).bytes();
  return `data:${type};base64,${bytes.toBase64()}`;
}

const svgUrl = (svg: string): string => `data:image/svg+xml,${encodeURIComponent(svg)}`;

/** Into the page where it follows the theme. One with a style of its own stays apart: that would reach the whole page. */
async function logoOf(root: string, file: string | undefined): Promise<string> {
  if (file === undefined) return '';
  const isWritten = file.startsWith('<svg');
  if (!isWritten && extname(file) !== '.svg')
    return `<img src="${escapeHtml(await dataUrl(root, file))}" alt="">`;
  const text = isWritten ? file : await Bun.file(resolve(root, file)).text();
  const [first, last] = [text.indexOf('<svg'), text.lastIndexOf('</svg>')];
  if (first === -1 || last < first) throw new Error(`${file} is not an SVG`);
  const svg = text.slice(first, last + '</svg>'.length);
  return /<style|\sid=/u.test(svg) ? `<img src="${escapeHtml(svgUrl(svg))}" alt="">` : svg;
}

function placesOf(
  docs: Docs,
  nav: Docs['nav'],
  { code, key }: { code: string | undefined; key: string },
): Place[] {
  return nav.map(({ text, link }) => {
    const title = localized(text, key, docs.code);
    const to = localized(link, key, docs.code);
    if (/^[a-z][\w+.-]*:/iu.test(to)) return { title, href: to, isPage: false };
    if (to.startsWith('/')) return { title, href: to.slice(1), isPage: false };
    if (!to.endsWith('.md'))
      throw new Error(`nav: ${to} must be a page (.md), a place on the site (/…) or an address`);
    return {
      title,
      href: `${code === undefined ? '' : `${code}/`}${pathOf(to.replace(/^\.\//u, ''))}`,
      isPage: true,
    };
  });
}

/** What every page has in common. */
export async function siteOf(docs: Docs, root: string): Promise<Site> {
  const { name, install, links, storage, original, translations } = docs;
  const languages = [
    { code: undefined, key: docs.code, language: original },
    ...Object.entries(translations).map(([code, language]) => ({ code, key: code, language })),
  ].map(({ code, key, language }): SiteLanguage => ({
    code,
    key,
    label: language.label,
    lang: language.lang,
    words: language.words,
    places: placesOf(docs, docs.nav, { code, key }),
    hasMeaning: docs.meaningIn.includes(key),
    guides: Object.fromEntries(
      Object.entries(docs.guides).map(([guide, { nav }]) => [
        guide,
        placesOf(docs, nav, { code, key }),
      ]),
    ),
    footer: docs.footer === undefined ? '' : localized(docs.footer, key, docs.code),
  }));
  const logo = await logoOf(root, docs.logo);
  const guides = Object.fromEntries(
    Object.entries(docs.guides).map(([key, guide]) => [
      key,
      { name: guide.name, package: guide.package, links: guide.links },
    ]),
  );
  return { name, logo, package: docs.package, install, links, guides, storage, languages };
}

/** The icon of the tab. */
export async function iconOf({ icon }: Docs, root: string): Promise<string | undefined> {
  if (icon === undefined) return undefined;
  if (icon.startsWith('<svg')) return svgUrl(icon);
  const url = await dataUrl(root, icon);
  return url;
}
