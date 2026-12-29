import { posix } from 'node:path';

/**
 * docs/ の 1 ページを HTML にする。見た目は Najimu の Markdown の部品（@najimu/markdown）のクラスを使う。
 * 部品そのもので描かないのは、見出しの `{#id}` や、動く見本のような HTML を、部品が（安全のために）通さないため。
 */
import { escapeHtml, joinCjkLines, siteHref, slugify } from '@najimu/docs';
import MarkdownIt, { type Token } from 'markdown-it';

import docs from '../docs.config';
import { translationOf } from '../locales';
import { withUi } from '../ui/markdown';
import type { Described } from '../ui/props';
import { ICONS, type Heading } from '../view/page';
import { copyButton } from './copyButton';

import s from '../../packages/markdown/src/markdown.module.css';

export type Hero = {
  name: string;
  /** `<wbr>` は、折り返してよい所 */
  text: string;
  tagline: string;
  actions: { theme: 'brand' | 'alt'; text: string; link: string }[];
};

type Rendered = {
  html: string;
  title: string;
  headings: Heading[];
  hero: Hero | undefined;
};

/** `components/index.md` → `components/`、`forms.md` → `forms`、`index.md` → `''`。サイトの URL に `.html` は付かない */
export const pathOf = (page: string): string => page.replace(/(?:(^|\/)index)?\.md$/u, '$1');

/** 本文のリンクの行き先。`base` はこのビルドを置くパス */
export function linkOf(page: string, href: string, base: string): string {
  const to = siteHref(docs, page, href) ?? href;
  if (to.startsWith('/')) return base + to.slice(1);
  if (/^(?:[a-z][\w+.-]*:|#)/iu.test(to)) return to;
  const [path = '', hash] = to.split('#');
  const target = pathOf(posix.join(posix.dirname(page), path));
  return `${base}${target}${hash === undefined ? '' : `#${hash}`}`;
}

const textOf = (inline: Token | undefined): string =>
  (inline?.children ?? [])
    .filter(({ type }) => type === 'text' || type === 'code_inline')
    .map(({ content }) => content)
    .join('');

/** 見出しの後ろに書いた `{#id}` を取って、id にする。無ければ GitHub と同じ作り方 */
function takeId(inline: Token | undefined): string {
  const last = inline?.children?.at(-1);
  const written = last?.type === 'text' ? /\s*\{#(?<id>[^\s}]+)\}\s*$/u.exec(last.content) : null;
  if (last === undefined || written === null) return slugify(textOf(inline));
  last.content = last.content.slice(0, written.index);
  return written.groups?.['id'] ?? '';
}

/** 同じ名前の見出しは、2 つ目から `-1`、`-2` が付く（GitHub と同じ） */
function uniqueIds(): (id: string) => string {
  const used = new Map<string, number>();
  return (id) => {
    const count = used.get(id) ?? 0;
    used.set(id, count + 1);
    return count === 0 ? id : `${id}-${String(count)}`;
  };
}

/** Najimu の Markdown の部品と同じクラスを付ける */
const CLASSES: Record<string, string | undefined> = {
  code_inline: s['code'],
  link_open: s['link'],
  bullet_list_open: s['list'],
  ordered_list_open: s['list'],
  blockquote_open: s['quote'],
  table_open: s['table'],
  hr: s['rule'],
  image: s['image'],
};

/** 部品の一覧（docs/components/index.md）の絵を入れる所。site/guide/tiles.tsx が埋める */
export const TILES_HOLE = '<!--tiles-->';

/** Markdown に書いた印 → サイトで入れるもの。GitHub では何も出ない */
const HOLES: Record<string, string> = {
  '<IconList />': `<div id="${ICONS}"></div>\n`,
  '<ComponentTiles />': TILES_HOLE,
};

/** Markdown の中に書いた HTML（props の表）にも、同じクラスを付ける */
const dressed = (html: string): string =>
  html
    .replaceAll('<code>', `<code class="${s['code'] ?? ''}">`)
    .replaceAll('<table>', `<table class="${s['table'] ?? ''}">`)
    .replaceAll('class="najimu-scroll"', `class="${s['scroll'] ?? ''}"`);

function dress(token: Token): void {
  const name = CLASSES[token.type];
  if (name !== undefined) token.attrJoin('class', name);
  token.children?.forEach(dress);
}

/** 表の列の名前。横に送る表の名前にもする（@najimu/markdown と同じ） */
const columnsOf = (tokens: readonly Token[], table: number): string => {
  const end = tokens.findIndex(({ type }, i) => i > table && type === 'thead_close');
  return tokens
    .slice(table, end)
    .filter(({ type }) => type === 'inline')
    .map((inline) => textOf(inline))
    .filter((text) => text !== '')
    .join(', ');
};

/** フロントマターと、残り */
function frontmatter(source: string): { data: Record<string, unknown>; body: string } {
  const found = /^---\n(?<yaml>[\s\S]*?)\n---\n/u.exec(source);
  if (found === null) return { data: {}, body: source };
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- docs/ に自分たちで書いた YAML
  const data = Bun.YAML.parse(found.groups?.['yaml'] ?? '') as Record<string, unknown>;
  return { data, body: source.slice(found[0].length) };
}

/** docs/index.md のフロントマターの `hero` */
const isHero = (hero: unknown): hero is Hero =>
  typeof hero === 'object' && hero !== null && 'actions' in hero;

export type Render = (page: string, source: string) => Rendered;

export function createRender(options: {
  base: string;
  highlight: (code: string, language: string) => string;
  described: () => ReadonlyMap<string, Described>;
}): Render {
  const { base, highlight, described } = options;
  const md = new MarkdownIt({ html: true, linkify: true });
  const { Token: NewToken } = new md.core.State('', md, {});
  const makeHtml = (html: string, type = 'html_block'): Token =>
    Object.assign(new NewToken(type, '', 0), { content: html });

  const { rules } = md.renderer;
  rules['table_open'] = (tokens, i, given, _, self) => {
    const name = escapeHtml(columnsOf(tokens, i));
    return `<div class="${s['scroll'] ?? ''}" role="region" aria-label="${name}" tabindex="0">${self.renderToken(tokens, i, given)}`;
  };
  rules['table_close'] = () => '</table></div>\n';
  rules['fence'] = (tokens, i, _, env) => {
    const { info = '', content = '' } = tokens[i] ?? {};
    const [language = ''] = info.split(' ');
    const file = /(?:^| )file=(?<path>\S+)/u.exec(info)?.groups?.['path'];
    const head = file === undefined ? '' : `<div class="g-file">${escapeHtml(file)}</div>`;
    const lines = highlight(content.replace(/\n$/u, ''), language);
    return `<div class="g-code">${head}<pre class="${s['block'] ?? ''}" tabindex="0"><code>${lines}</code></pre>${copyButton(typeof env?.['code'] === 'string' ? env['code'] : undefined)}</div>\n`;
  };
  rules['html_block'] = (tokens, i) => {
    const html = tokens[i]?.content ?? '';
    const hole = HOLES[html.trim()];
    if (hole !== undefined) return hole;
    // 訳の印のような、書く人のためのコメントは出さない。Markdown では、コメントだけで 1 つのかたまりになる
    return html.trimStart().startsWith('<!--') ? '' : dressed(html);
  };

  return (page, source) => {
    const { data, body } = frontmatter(source);
    const code = translationOf(page)?.code;
    const isTranslated = code !== undefined;
    const tokens = withUi(page, md.parse(body, {}), described, makeHtml);
    const id = uniqueIds();
    const headings: Heading[] = [];
    let title = typeof data['title'] === 'string' ? data['title'] : '';

    tokens.forEach((token, i) => {
      if (isTranslated) joinCjkLines(token.children ?? []);
      if (token.type !== 'heading_open') return;
      const inline = tokens[i + 1];
      const own = id(takeId(inline));
      const level = Number(token.tag.slice(1));
      // id は最初の属性にする（scripts/docsTranslations.ts の headingProblems が読む）
      token.attrSet('id', own);
      token.attrSet('tabindex', '-1');
      token.attrJoin('class', [s['heading'], level < 4 && s[`is-${String(level)}`]].join(' '));
      const text = textOf(inline);
      if (level === 1 && title === '') title = text;
      if (level === 2 || level === 3) headings.push({ id: own, text, level });
      // 見出しそのものを、その場所へのリンクにする。中にもうリンクがあれば、入れ子にできないので付けない
      const children = inline?.children ?? [];
      if (level === 1 || children.some(({ type }) => type === 'link_open')) return;
      const open = makeHtml(`<a class="g-self" href="#${escapeHtml(own)}">`, 'html_inline');
      const close = makeHtml('</a>', 'html_inline');
      if (inline !== undefined) inline.children = [open, ...children, close];
    });

    tokens
      .flatMap(({ children }) => children ?? [])
      .forEach((token) => {
        if (token.type !== 'link_open') return;
        const to = linkOf(page, String(token.attrGet('href')), base);
        token.attrSet('href', to);
        if (!/^https?:/u.test(to)) return;
        token.attrSet('target', '_blank');
        token.attrSet('rel', 'noreferrer');
      });
    tokens.forEach(dress);

    const html = md.renderer.render(tokens, md.options, { code });
    return { html, title, headings, hero: isHero(data['hero']) ? data['hero'] : undefined };
  };
}
