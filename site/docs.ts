/**
 * docs/ の Markdown を、GitHub で読める形のままサイトに載せるための読み替え。
 * サイドバーは目次（docs/README.md と、訳の docs/<言語>/README.md）から作るので、ページを足すときは目次に 1 行足すだけでよい。
 */
import { readFile } from 'node:fs/promises';
import { join, posix } from 'node:path';

import { LOCALES, translationOf } from './locales';
import { APPS_DIR, CATALOG_DIR, REPO, SITE } from './meta';

type SidebarItem = { text: string; link: string };
export type SidebarSection = { text: string; collapsed: boolean; items: SidebarItem[] };

/** サイトに載せない、目次と、開発者向けのページ（日本語）。リンクは GitHub に向ける */
const EXCLUDED = [
  ...['', ...Object.keys(LOCALES).map((code) => `${code}/`)].map(
    (language) => `${language}README.md`,
  ),
  'RELEASE.md',
  '_translations.md',
];

/** 原文のうち、サイトに載せるページ（docs/ からのパス）。訳はこれと同じだけ要る */
export async function englishPages(docs: string): Promise<string[]> {
  const pages = await Array.fromAsync(new Bun.Glob('**/*.md').scan({ cwd: docs }));
  return pages.filter((page) => !isExcluded(page) && translationOf(page) === undefined).toSorted();
}

const isExcluded = (path: string): boolean =>
  EXCLUDED.some((pattern) => new Bun.Glob(pattern).match(path));

/** 目次の「## 見出し」と、その下のリンクを順に拾う。少なければ、初めから全部開いておく */
export function sidebarFromReadme(readme: string, code?: string): SidebarSection[] {
  const base = code === undefined ? '/' : `/${code}/`;
  const sections = readme.split(/^## /mu).slice(1);
  return sections.flatMap((section, index) => {
    const heading = section.slice(0, section.indexOf('\n')).trim();
    const items = [...section.matchAll(/\[([^\]]+)\]\(\.\/([^)#]+\.md)\)/gu)].flatMap(
      ([, text = '', path = '']) =>
        isExcluded(path)
          ? []
          : [{ text: text.replace(/^\w/u, (c) => c.toUpperCase()), link: `${base}${path}` }],
    );
    return items.length === 0
      ? []
      : [{ text: heading, collapsed: sections.length > 3 && index > 1, items }];
  });
}

/** 目次を読んで、サイドバーを作る */
export async function readSidebar(docs: string, code?: string): Promise<SidebarSection[]> {
  const readme = await readFile(join(docs, code ?? '', 'README.md'), 'utf8');
  return sidebarFromReadme(readme, code);
}

/**
 * docs/ のページに書いたリンクの、サイトでの行き先。そのままでよければ undefined。
 * - サイトに無いファイル（../README.md・packages/ など）は GitHub へ
 * - カタログとサンプルアプリ（絶対 URL で書いてある）は同じサイトの中へ。手元の preview でもそのまま開ける。
 *   base（/najimu/）は site/guide/markdown.ts が付ける
 */
export function siteHref(page: string, href: string): string | undefined {
  if ([CATALOG_DIR, APPS_DIR].some((dir) => href.startsWith(`${SITE}${dir}/`))) {
    return `/${href.slice(SITE.length)}`;
  }
  if (/^(?:[a-z]+:|[/#])/iu.test(href)) return undefined;
  const [path = '', hash] = href.split('#');
  const target = posix.join('docs', posix.dirname(page), path);
  const inDocs = target.startsWith('docs/') && !isExcluded(target.slice('docs/'.length));
  if (inDocs) return undefined;
  return `${REPO}/blob/main/${target}${hash === undefined ? '' : `#${hash}`}`;
}

/** 行の折り返しの前後が、漢字・かな（約物を含む）どうしか、どちらかが全角の約物 */
const BETWEEN_CJK =
  /[\p{sc=Han}\p{sc=Hira}\p{sc=Kana}\u3000-\u303F\u30FC\uFF00-\uFFEF“”]\n[\p{sc=Han}\p{sc=Hira}\p{sc=Kana}\u3000-\u303F\u30FC\uFF00-\uFFEF“”]|[、。，；：（）「」]\n|\n[、。，；：（）「」]/u;

/**
 * 訳の本文（markdown-it の inline の中身）から、日本語・中国語の字のあいだの折り返しを消す。残すと画面で空白になる。
 * リンクや太字の印は飛ばして、前後の文字で決める。
 */
export function joinCjkLines(tokens: { type: string; content: string }[]): void {
  const inline = tokens.filter(({ type, content }) => content !== '' || type === 'softbreak');
  inline.forEach((token, i) => {
    const before = inline[i - 1]?.content.slice(-1) ?? '';
    const after = inline[i + 1]?.content.slice(0, 1) ?? '';
    if (token.type === 'softbreak' && BETWEEN_CJK.test(`${before}\n${after}`)) token.type = 'text';
  });
}

/** 見出しの id。docs/ の `#…` は GitHub で開けるように書くので、サイトも GitHub と同じ作り方にする */
export const slugify = (heading: string): string =>
  heading
    .trim()
    .toLowerCase()
    .replaceAll(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '')
    .replaceAll(' ', '-');

/** 本文の外で作るもの（scripts/site.ts、.github/workflows/site.yml）。行き先があるかは、ここでは分からない */
const ELSEWHERE = [APPS_DIR, CATALOG_DIR].map((dir) => `${dir}/`);

/** サイトのページ（パス → HTML）にある、行き先のページか見出しの無いリンク。`base` はサイトを置くパス、`files` は HTML でない行き先 */
export function deadLinks(
  pages: ReadonlyMap<string, string>,
  base: string,
  files: readonly string[] = [],
): string[] {
  const others = new Set(files);
  const dead = new Set<string>();
  pages.forEach((html, page) => {
    [...html.matchAll(/<a [^>]*?href="([^"#]*)(?:#([^"]+))?"/gu)].forEach(([, path = '', hash]) => {
      if (/^(?:[a-z][\w+.-]*:|\/\/)/iu.test(path)) return;
      const from = path === '' ? page : posix.join(posix.dirname(page), path);
      const site = (path.startsWith(base) ? path.slice(base.length) : from).replace(/\?.*$/u, '');
      if (others.has(site) || ELSEWHERE.some((dir) => site.startsWith(dir))) return;
      const file = site.replace(/(?:(^|\/)|\.html)$/u, (_, dir: string | undefined) =>
        dir === undefined ? '' : `${dir}index`,
      );
      const target = pages.get(`${file}.html`);
      const isThere = hash === undefined || target?.includes(`id="${decodeURIComponent(hash)}"`);
      if (target !== undefined && isThere === true) return;
      dead.add(`${page} の ${path}${hash === undefined ? '' : `#${hash}`} の行き先が無い`);
    });
  });
  return [...dead];
}
