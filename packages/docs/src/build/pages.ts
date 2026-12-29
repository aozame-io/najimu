/** Draws the pages of the folder. */
import { join, resolve } from 'node:path';

import { h, type ComponentType } from 'preact';
import { renderToString } from 'preact-render-to-string';

import type { CurrentChannel } from '../channels';
import type { Docs, PageInfo } from '../config';
import { codeLanguagesIn, createHighlight } from '../highlight';
import { escapeHtml } from '../html';
import { pageMarkdown } from '../llms';
import { guideOf, originalPages, readSidebar, translationOf } from '../pages';
import { pathOf } from '../paths';
import type { BlockProps, SiteTools, StaticPageProps } from '../slots';
import { isBehind } from '../translations';
import { drawIsland, pageIsland } from '../view/island';
import { NotFound } from '../view/notFound';
import type { Page, Section } from '../view/page';
import { Shell } from '../view/shell';
import { SiteProvider, type Site } from '../view/site';
import type { Assets } from './bundle';
import { documentOf, type PageAssets } from './document';
import { frontsIn } from './fronts';
import { drawHome, isHero } from './home';
import { createRender, type BlockUse } from './markdown';
import { iconOf } from './values';

export type Built = {
  /** In the folder of the site: `ja/forms.html`. */
  file: string;
  page: Page;
  /** The text for the search, without the blocks. */
  text: string;
  /** The pictures and videos of the folder that it shows. */
  files: readonly string[];
  /** For an AI. A page that the project draws has none. */
  markdown: () => string | undefined;
  /** The whole HTML. It takes longer than the rest, so it is drawn when it is needed. */
  draw: (assets: Assets) => string;
};

/** The day of the last change of each file: `forms.md` → `2026-12-29`. Empty without git. */
async function changedDays(folder: string): Promise<Map<string, string>> {
  const { stdout } = await Bun.$`git log --format=%x00%cs --name-only --relative -- .`
    .cwd(folder)
    .quiet()
    .nothrow();
  const days = new Map<string, string>();
  stdout
    .toString()
    .split('\0')
    .forEach((commit) => {
      const [day = '', ...files] = commit.split('\n').filter((line) => line !== '');
      files
        .filter((file) => !days.has(file))
        .forEach((file) => {
          days.set(file, day);
        });
    });
  return days;
}

/** What the search reads, one file for each language. */
export const searchFile = (docs: Docs, code: string | undefined): string =>
  `search/${code ?? docs.code}.json`;

async function tocOf(
  docs: Docs,
  folder: string,
  code?: string,
  guide?: string,
): Promise<Section[]> {
  const sections = await readSidebar(docs, folder, code, guide);
  return sections.map(({ text, collapsed, items }) => ({
    text,
    collapsed,
    items: items.map((item) => ({ text: item.text, path: pathOf(item.link.slice(1)) })),
  }));
}

/** The component of a file of the project. */
async function componentIn(root: string, file: string): Promise<ComponentType<PageInfo>> {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- checked below
  const { default: found } = (await import(resolve(root, file))) as {
    default?: ComponentType<PageInfo>;
  };
  if (typeof found !== 'function')
    throw new Error(`${file} has no component as its default export`);
  return found;
}

/** For the head of a page as Markdown. A site without channels says nothing of its version, unless its guide does. */
const versionOf = ({ version, notice }: CurrentChannel, own?: string): string | undefined =>
  version ?? own ?? (notice === undefined ? undefined : 'main (not released on npm yet)');

export type Pages = {
  /** The pages on the site, as files in the folder. */
  list: () => Promise<string[]>;
  build: (file: string) => Promise<Built>;
  missing: (assets: Assets) => string;
};

export type PagesOptions = { root: string; channel: CurrentChannel; site: Site };

export async function createPages(docs: Docs, options: PagesOptions): Promise<Pages> {
  const { root, channel, site } = options;
  const folder = resolve(root, docs.folder);
  const base = docs.base + channel.path;
  const home = docs.url + channel.path;
  const { label, menu, notice } = channel;
  const files = await Array.fromAsync(
    new Bun.Glob('**/*.md').scan({ cwd: folder, absolute: true }),
  );
  const languages = await Promise.all(
    files.map(async (file) => codeLanguagesIn(await Bun.file(file).text())),
  );
  const highlight = await createHighlight([...docs.codeLanguages, ...languages.flat()]);
  const render = createRender(docs, { base, highlight });
  const [days, icon] = await Promise.all([changedDays(folder), iconOf(docs, root)]);
  const slots = { islands: {} };
  const read = async (file: string): Promise<string | undefined> => {
    const found = Bun.file(join(folder, file));
    return (await found.exists()) ? found.text() : undefined;
  };

  const assetsOf = (
    { script, styles, font, images, more }: Assets,
    source?: string,
  ): PageAssets => ({
    script,
    font,
    images,
    icon,
    styles: [
      styles,
      ...more.filter(({ isFor }) => source !== undefined && isFor(source)).map(({ path }) => path),
    ],
  });

  async function build(file: string): Promise<Built> {
    const { code, source } = translationOf(docs, file) ?? { source: file };
    const language = code ?? docs.code;
    const guide = guideOf(docs, source);
    const [own, original = '', toc] = await Promise.all([
      read(file),
      read(source),
      tocOf(docs, folder, code, guide),
    ]);
    // A page that is not translated yet is there as the original, so that no link to it is dead
    const [text, from] = own === undefined ? [original, source] : [own, file];
    const info: PageInfo = { base, path: pathOf(file), language };
    let count = 0;
    const island = async (name: string, script: string, props: PageInfo): Promise<string> => {
      const id = `island-${String(count)}`;
      count += 1;
      const Component = await componentIn(root, script);
      const drawn = renderToString(drawIsland({ id, Component, props, code, site, slots }));
      return `<div class="g-island" id="${id}" data-island="${escapeHtml(name)}" data-props="${escapeHtml(JSON.stringify(props))}">${drawn}</div>`;
    };

    /** The blocks of the text and of what is drawn with `render`. */
    const uses: BlockUse[] = [];
    const shown = new Set<string>();
    const written = (markdown: string) => {
      const expanded = docs.expand(markdown, { file, language, for: 'page' });
      const rendered = render(from, expanded, code);
      rendered.files.forEach((path) => {
        shown.add(path);
      });
      const renamed = rendered.blocks.reduce((html, { hole, ...block }) => {
        const place = `<!--block-of-page-${String(uses.length)}-->`;
        uses.push({ ...block, hole: place });
        return html.replace(hole, place);
      }, rendered.html);
      return { ...rendered, html: renamed };
    };
    const tools: SiteTools = { sections: toc, render: (markdown) => written(markdown).html };

    const block = async ({ name, props: attributes }: BlockUse): Promise<string> => {
      const made = docs.blocks[name];
      const props: BlockProps = { ...attributes, ...info };
      if (made === undefined) throw new Error(`<${name} /> is not in blocks`);
      const html = await (typeof made === 'string'
        ? island(name, made, props)
        : made(props, tools));
      return html;
    };
    /** A block can have others in what it renders, so this goes on until none is left. */
    const filled = async (html: string, done = 0): Promise<string> => {
      const now = uses.slice(done);
      if (now.length === 0) return html;
      const drawn = await Promise.all(now.map(block));
      return filled(
        now.reduce((all, { hole }, i) => all.replace(hole, () => drawn[i] ?? ''), html),
        done + now.length,
      );
    };

    const { html: body, title, headings, data } = written(text);
    const { [source.replace(/\.md$/u, '')]: given } = docs.pages;
    const { hero, description } = data;
    const about = guide === undefined ? undefined : docs.guides[guide];
    const { name: called } = about ?? docs;
    const drawPage = async (): Promise<string> => {
      const whole: StaticPageProps = { ...info, title, data, body };
      if (typeof given === 'function') return given(whole, tools);
      if (typeof given === 'string') {
        const props = { ...info, title, data };
        const name = pageIsland(source.replace(/\.md$/u, ''));
        const top = await island(name, given, props);
        return body.trim() === ''
          ? top
          : `${top}<div class="g-article g-wide g-prose">${body}</div>`;
      }
      return isHero(hero) ? drawHome({ ...whole, hero, logo: site.logo }) : body;
    };
    const [html, fronts] = await Promise.all([
      drawPage().then(filled),
      frontsIn(docs, from, text, read),
    ]);
    const page: Page = {
      base,
      path: info.path,
      guide,
      code,
      title: title === '' ? called : title,
      headings,
      toc,
      updated: days.get(file),
      outdated:
        code !== undefined && (own === undefined || (docs.isOutdated ?? isBehind)(original, text)),
      isFront: given !== undefined || isHero(hero),
      isWide: docs.isWide(source),
      channel: { label, menu, notice },
      search: base + searchFile(docs, code),
    };
    return {
      file: file.replace(/\.md$/u, '.html'),
      page,
      files: [...shown],
      text: body.replaceAll(/<!--block-of-page-\d+-->/gu, ''),
      markdown: () =>
        page.isFront
          ? undefined
          : pageMarkdown(docs, {
              file: from,
              title: page.title,
              markdown: text,
              expand: (markdown) => docs.expand(markdown, { file, language, for: 'ai' }),
              home,
              url: home + page.path,
              version: versionOf(channel, about?.version),
              guide: about?.name,
              fronts,
            }),
      draw: (assets) =>
        documentOf(
          docs,
          page,
          renderToString(
            h(SiteProvider, { value: { site, slots }, children: h(Shell, { page, html }) }),
          ),
          assetsOf(assets, source),
          typeof description === 'string' ? description : undefined,
        ),
    };
  }

  return {
    build,
    list: async () => {
      const pages = await originalPages(docs, folder);
      const folders = ['', ...Object.keys(docs.translations).map((code) => `${code}/`)];
      return folders.flatMap((code) => pages.map((page) => code + page));
    },
    missing: (assets) =>
      documentOf(
        docs,
        { base, title: '404' },
        renderToString(
          h(SiteProvider, {
            value: { site, slots },
            children: h(NotFound, { base, code: undefined }),
          }),
        ),
        assetsOf(assets),
      ),
  };
}
