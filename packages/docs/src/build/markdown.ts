/**
 * A page of Markdown as HTML, with the classes of the Markdown component of Najimu (@najimu/markdown). It is not drawn
 * with the component itself: that lets no HTML through, to be safe, and knows no `{#id}`.
 */
import { posix } from 'node:path';

import MarkdownIt, { type Token } from 'markdown-it';

import type { Docs } from '../config';
import { escapeHtml } from '../html';
import { joinCjkLines, siteHref, slugify } from '../pages';
import type { Heading } from '../view/page';
import type { DocsWords } from '../words';
import { addBoxes } from './boxes';
import { copyButton } from './copyButton';

import s from '../../../markdown/src/markdown.module.css';

/** `<Gallery group="forms" />` in the text. The HTML has `hole` where it goes. */
export type BlockUse = { hole: string; name: string; props: Readonly<Record<string, string>> };

type Rendered = {
  html: string;
  title: string;
  headings: Heading[];
  /** What is between the `---` at the top. */
  data: Record<string, unknown>;
  blocks: BlockUse[];
  /** The pictures and videos it shows, as paths in the folder of the pages. */
  files: string[];
};

/** `components/index.md` → `components/`, `forms.md` → `forms`, `index.md` → `''`: an address has no `.html`. */
export const pathOf = (page: string): string => page.replace(/(?:(^|\/)index)?\.md$/u, '$1');

/** Where a link in the text goes. `base` is the path of this build. */
export function linkOf(docs: Docs, page: string, href: string, base: string): string {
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

/** Takes `{#id}` off the end of a heading. Without it the id is that of GitHub. */
function takeId(inline: Token | undefined): string {
  const last = inline?.children?.at(-1);
  const written =
    last?.type === 'text' ? /\{#(?<id>[^\s{}]+)\}$/u.exec(last.content.trimEnd()) : null;
  if (last === undefined || written === null) return slugify(textOf(inline));
  last.content = last.content.slice(0, written.index).trimEnd();
  return written.groups?.['id'] ?? '';
}

/** The second heading of a name gets `-1`, the third `-2`, as on GitHub. */
function uniqueIds(): (id: string) => string {
  const used = new Map<string, number>();
  return (id) => {
    const count = used.get(id) ?? 0;
    used.set(id, count + 1);
    return count === 0 ? id : `${id}-${String(count)}`;
  };
}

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

/** Lines that are only a block of the project. HTML names are lowercase. */
const BLOCKS = /^(?:<[A-Z]\w*(?:\s+[a-z][\w-]*="[^"]*")*\s*\/>\s*)+$/u;
const BLOCK = /<(?<name>[A-Z]\w*)(?<given>(?:\s+[a-z][\w-]*="[^"]*")*)\s*\/>/gu;

/** The same classes for HTML that is written in the Markdown. */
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

const SHOWN =
  /(?<=<(?:img|video|audio|source)\b[^<>]*\s)(?<name>src|srcset|poster)="(?<href>[^" ]+)"/gu;

/** A picture beside the pages goes by its whole path, as a page can be at another address than its file is. */
function takeFiles(page: string, base: string, tokens: readonly Token[]): string[] {
  const files: string[] = [];
  const shown = (href: string): string => {
    if (/^(?:[a-z][\w+.-]*:|[/#])/iu.test(href)) return href;
    const path = posix.join(posix.dirname(page), decodeURI(href));
    files.push(path);
    return base + encodeURI(path);
  };
  const take = (token: Token): void => {
    if (token.type === 'image') token.attrSet('src', shown(String(token.attrGet('src'))));
    if (token.type === 'html_block' || token.type === 'html_inline')
      token.content = token.content.replaceAll(
        SHOWN,
        (_, name: string, href: string) => `${name}="${shown(href)}"`,
      );
    token.children?.forEach(take);
  };
  tokens.forEach(take);
  return files;
}

/** The names of the columns, which name the table too where it is scrolled. As @najimu/markdown does. */
const columnsOf = (tokens: readonly Token[], table: number): string => {
  const end = tokens.findIndex(({ type }, i) => i > table && type === 'thead_close');
  return tokens
    .slice(table, end)
    .filter(({ type }) => type === 'inline')
    .map((inline) => textOf(inline))
    .filter((text) => text !== '')
    .join(', ');
};

/** What is between the `---` at the top, and the rest. */
function frontmatter(source: string): { data: Record<string, unknown>; body: string } {
  const found = /^---\n(?<yaml>[\s\S]*?)\n---\n/u.exec(source);
  if (found === null) return { data: {}, body: source };
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the project wrote the YAML
  const data = Bun.YAML.parse(found.groups?.['yaml'] ?? '') as Record<string, unknown>;
  return { data, body: source.slice(found[0].length) };
}

/** `code` is the language of the page, undefined for the original. */
export type Render = (page: string, source: string, code?: string) => Rendered;

const envWords = (env: unknown): DocsWords =>
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- given to every render below
  (env as { words: DocsWords }).words;

export function createRender(
  docs: Docs,
  options: { base: string; highlight: (code: string, language: string) => string },
): Render {
  const { base, highlight } = options;
  const md = new MarkdownIt({ html: true, linkify: true });
  addBoxes(md, (box, env) => envWords(env)[box]);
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
    return `<div class="g-code">${head}<pre class="${s['block'] ?? ''}" tabindex="0"><code>${lines}</code></pre>${copyButton(envWords(env).copy)}</div>\n`;
  };
  rules['html_block'] = (tokens, i) => {
    const html = tokens[i]?.content ?? '';
    // A comment is for those who write. In Markdown it is a part of its own
    return html.trimStart().startsWith('<!--') ? '' : dressed(html);
  };

  /** Puts a hole where a block goes, and keeps what goes there. */
  function takeBlocks(page: string, tokens: readonly Token[]): BlockUse[] {
    const blocks: BlockUse[] = [];
    tokens.forEach((token) => {
      if (token.type !== 'html_block' || !BLOCKS.test(token.content.trim())) return;
      token.type = 'block_hole';
      token.content = token.content.trim().replaceAll(BLOCK, (_, name: string, given: string) => {
        if (docs.blocks[name] === undefined)
          throw new Error(`${docs.folder}/${page}: <${name} /> is not in blocks`);
        const props = Object.fromEntries(
          Array.from(given.matchAll(/(?<key>[\w-]+)="(?<value>[^"]*)"/gu), ({ groups }) => [
            groups?.['key'] ?? '',
            groups?.['value'] ?? '',
          ]),
        );
        const hole = `<!--block-${String(blocks.length)}-->`;
        blocks.push({ hole, name, props });
        return hole;
      });
    });
    return blocks;
  }
  rules['block_hole'] = (tokens, i) => `${tokens[i]?.content ?? ''}\n`;

  return (page, source, code) => {
    const { data, body } = frontmatter(source);
    const { words } = (code === undefined ? undefined : docs.translations[code]) ?? docs.original;
    const env = { words };
    const tokens = md.parse(body, env);
    const blocks = takeBlocks(page, tokens);
    const isCjk = /^(?:ja|zh)\b/iu.test(
      (code === undefined ? undefined : docs.translations[code]?.lang) ?? docs.original.lang,
    );
    const id = uniqueIds();
    const headings: Heading[] = [];
    let title = typeof data['title'] === 'string' ? data['title'] : '';

    tokens.forEach((token, i) => {
      if (isCjk) joinCjkLines(token.children ?? []);
      if (token.type !== 'heading_open') return;
      const inline = tokens[i + 1];
      const own = id(takeId(inline));
      const level = Number(token.tag.slice(1));
      // The id first: searchEntries.ts reads it there
      token.attrSet('id', own);
      token.attrSet('tabindex', '-1');
      token.attrJoin('class', [s['heading'], level < 4 && s[`is-${String(level)}`]].join(' '));
      const text = textOf(inline);
      if (level === 1 && title === '') title = text;
      if (level === 2 || level === 3) headings.push({ id: own, text, level });
      // The heading is a link to itself, unless it has a link in it: one cannot be in another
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
        const to = linkOf(docs, page, String(token.attrGet('href')), base);
        token.attrSet('href', to);
        if (!/^https?:/u.test(to)) return;
        token.attrSet('target', '_blank');
        token.attrSet('rel', 'noreferrer');
      });
    const files = takeFiles(page, base, tokens);
    tokens.forEach(dress);

    return {
      html: md.renderer.render(tokens, md.options, env),
      title,
      headings,
      data,
      blocks,
      files,
    };
  };
}
