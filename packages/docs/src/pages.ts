/**
 * Reads the Markdown of the folder as it is written for GitHub. The menu comes from the table of contents (`README.md`,
 * one for every language), so a new page needs only a line there.
 */
import { join, posix } from 'node:path';

import type { Docs } from './config';

type SidebarItem = {
  text: string;
  link: string;
  /** What is on the page, from behind its link: `- [Data](./data.md): Tables, lists and trees`. */
  about?: string;
};
export type SidebarSection = { text: string; collapsed: boolean; items: SidebarItem[] };

/** `ja/faq.md` is `faq.md` in the language `ja`. Undefined for a page of the original. */
export function translationOf(
  { translations }: Pick<Docs, 'translations'>,
  page: string,
): { code: string; source: string } | undefined {
  const code = page.split('/', 1)[0] ?? '';
  return Object.hasOwn(translations, code)
    ? { code, source: page.slice(code.length + 1) }
    : undefined;
}

/** The guide that a page of the original is in. */
export const guideOf = ({ guides }: Pick<Docs, 'guides'>, source: string): string | undefined => {
  const [folder = ''] = source.split('/', 1);
  return source.includes('/') && Object.hasOwn(guides, folder) ? folder : undefined;
};

/** The pages of the original that are on the site, as paths in `folder`. */
export async function originalPages(docs: Docs, folder: string): Promise<string[]> {
  const pages = await Array.fromAsync(new Bun.Glob('**/*.md').scan({ cwd: folder }));
  return pages
    .filter((page) => !docs.isExcluded(page) && translationOf(docs, page) === undefined)
    .toSorted();
}

const LINK = /\[([^[\]]+)\]\(\.\/([^()#]+)\)/gu;

/** A line that goes on with the item above it */
const goesOn = (line: string): boolean =>
  /^[ \t]/u.test(line) && line.trim() !== '' && !/^[-*+] /u.test(line.trim());

/**
 * What follows a link after a colon, up to the next item. More links behind a link are pages below it, and no words
 * about it.
 */
function aboutAt(section: string, end: number): { about?: string } {
  if (!/^:[ \t]/u.test(section.slice(end, end + 2))) return {};
  const [first = '', ...rest] = section.slice(end + 1).split('\n');
  const next = rest.findIndex((line) => !goesOn(line));
  const lines = [first, ...(next === -1 ? rest : rest.slice(0, next))];
  const about = lines.map((line) => line.trim()).join(' ');
  return about.trim() === '' || about.includes('](') ? {} : { about: about.trim() };
}

/** The `##` headings with the links below them. With only a few of them, all start open. */
export function sidebarFromReadme(
  docs: Docs,
  readme: string,
  code?: string,
  guide?: string,
): SidebarSection[] {
  const within = guide === undefined ? '' : `${guide}/`;
  const base = `${code === undefined ? '/' : `/${code}/`}${within}`;
  const sections = readme.split(/^## /mu).slice(1);
  return sections.flatMap((section, index) => {
    const heading = section.slice(0, section.indexOf('\n')).trim();
    const items = [...section.matchAll(LINK)].flatMap(
      ({ 0: link, 1: text = '', 2: path = '', index: at }) =>
        !path.endsWith('.md') || docs.isExcluded(within + path)
          ? []
          : [{ text, link: `${base}${path}`, ...aboutAt(section, at + link.length) }],
    );
    return items.length === 0
      ? []
      : [{ text: heading, collapsed: sections.length > 3 && index > 1, items }];
  });
}

export async function readSidebar(
  docs: Docs,
  folder: string,
  code?: string,
  guide?: string,
): Promise<SidebarSection[]> {
  const [own, original] = [code ?? '', ''].map((language) =>
    Bun.file(join(folder, language, guide ?? '', 'README.md')),
  );
  // A language can start without a table of contents of its own
  const file = (await own?.exists()) === true ? own : original;
  const isThere = await file?.exists();
  if (
    file !== undefined &&
    (isThere === true || Object.keys(docs.guides).length === 0 || guide !== undefined)
  )
    return sidebarFromReadme(docs, await file.text(), code, guide);
  // Outside of the guides there may be no more than the page that leads to them
  const guides = Object.entries(docs.guides).map(async ([key, { name }]) => {
    const sections = await readSidebar(docs, folder, code, key);
    return { text: name, collapsed: true, items: sections.flatMap(({ items }) => items) };
  });
  return Promise.all(guides);
}

/**
 * Where a link of a page goes on the site, or undefined where it stays as it is written. A file that is not on the
 * site is in the repository. The base of the site is not in it.
 */
export function siteHref(docs: Docs, page: string, href: string): string | undefined {
  const own = docs.resolveLink(page, href);
  if (own !== undefined) return own;
  if (/^(?:[a-z]+:|[/#])/iu.test(href)) return undefined;
  const { folder, repository } = docs;
  const [path = '', hash] = href.split('#');
  const target = posix.join(folder, posix.dirname(page), path);
  const isOnSite =
    target.startsWith(`${folder}/`) && !docs.isExcluded(target.slice(folder.length + 1));
  if (isOnSite || repository === undefined) return undefined;
  return `${repository}/blob/main/${target}${hash === undefined ? '' : `#${hash}`}`;
}

/** A line break between two Chinese or Japanese characters, or beside a full-width mark */
const BETWEEN_CJK =
  /[\p{sc=Han}\p{sc=Hira}\p{sc=Kana}\u3000-\u303F\u30FC\uFF00-\uFFEF“”]\n[\p{sc=Han}\p{sc=Hira}\p{sc=Kana}\u3000-\u303F\u30FC\uFF00-\uFFEF“”]|[、。，；：（）「」]\n|\n[、。，；：（）「」]/u;

/**
 * Takes the line breaks out of Chinese and Japanese text, which would show as spaces. `tokens` are those inside a block
 * of markdown-it; what is not text, such as the start of a link, is passed over.
 */
export function joinCjkLines(tokens: { type: string; content: string }[]): void {
  const inline = tokens.filter(({ type, content }) => content !== '' || type === 'softbreak');
  inline.forEach((token, i) => {
    const before = inline[i - 1]?.content.slice(-1) ?? '';
    const after = inline[i + 1]?.content.slice(0, 1) ?? '';
    if (token.type === 'softbreak' && BETWEEN_CJK.test(`${before}\n${after}`)) token.type = 'text';
  });
}

/** The id of a heading, as GitHub makes it: the links in the Markdown have to work there too. */
export const slugify = (heading: string): string =>
  heading
    .trim()
    .toLowerCase()
    .replaceAll(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '')
    .replaceAll(' ', '-');

export type DeadLink = { page: string; href: string };

/**
 * The links that go to no page, or to no heading of it. `pages` are the paths of the built files with their HTML,
 * `base` is the path of this build, and `files` are other files that are there.
 */
export function deadLinks(
  { folders }: Pick<Docs, 'folders'>,
  pages: ReadonlyMap<string, string>,
  base: string,
  files: readonly string[] = [],
): DeadLink[] {
  const others = new Set(files);
  const dead = new Map<string, DeadLink>();
  pages.forEach((html, page) => {
    [...html.matchAll(/<a [^<>]*?href="([^"#]*)(?:#([^"]+))?"/gu)].forEach(
      ([, path = '', hash]) => {
        if (/^(?:[a-z][\w+.-]*:|\/\/)/iu.test(path)) return;
        const from = path === '' ? page : posix.join(posix.dirname(page), path);
        const [site = ''] = (path.startsWith(base) ? path.slice(base.length) : from).split('?', 1);
        if (others.has(site) || folders.some((dir) => site.startsWith(`${dir}/`))) return;
        const file = site.replace(/(?:(^|\/)|\.html)$/u, (_, dir: string | undefined) =>
          dir === undefined ? '' : `${dir}index`,
        );
        const target = pages.get(`${file}.html`);
        const isThere = hash === undefined || target?.includes(`id="${decodeURIComponent(hash)}"`);
        if (target !== undefined && isThere === true) return;
        const href = `${path}${hash === undefined ? '' : `#${hash}`}`;
        dead.set(`${page} ${href}`, { page, href });
      },
    );
  });
  return [...dead.values()];
}
