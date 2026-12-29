/** docs/ の全ページを、ガイドのページにする。 */
import { join } from 'node:path';

import { createHighlight, isCurrent, originalPages, pageMarkdown, readSidebar } from '@najimu/docs';
import { h } from 'preact';
import { renderToString } from 'preact-render-to-string';

import type { currentChannel } from '../channels';
import { componentNames, saidCount } from '../componentCount';
import config from '../docs.config';
import { expandProps } from '../llms';
import { LOCALES, translationOf } from '../locales';
import { BASE, SITE } from '../meta';
import { describeUi, type Described } from '../ui/props';
import { draw as drawIcons } from '../view/iconIsland';
import { NotFound } from '../view/notFound';
import { ICONS, type Page, type Section } from '../view/page';
import { Shell } from '../view/shell';
import { documentOf, type Assets } from './document';
import { Home } from './home';
import { createRender, pathOf, TILES_HOLE } from './markdown';
import { drawPreviews } from './previews';
import { allTiles, componentSections, homeTiles } from './tiles';

type Built = {
  /** 出力の中の置き場所（`ja/forms.html`） */
  file: string;
  page: Page;
  /** 本文。検索が読む。一覧の絵のような、文でないものは入らない */
  text: string;
  /** AI が読む Markdown。トップページには無い */
  markdown: () => string | undefined;
  /** 1 枚の HTML にする。ほかと違って遅いので、要るときに描く */
  draw: (assets: Assets) => string;
};

type Channel = ReturnType<typeof currentChannel>;

/** docs/ のページと訳を最後に変えた日（`forms.md` → `2026-12-29`）。git が無ければ空 */
async function changedDays(docs: string): Promise<Map<string, string>> {
  const { stdout } = await Bun.$`git log --format=%x00%cs --name-only --relative -- .`
    .cwd(docs)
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

/** トップページの頭に置く、入れるためのコマンド */
const INSTALL = '```sh\nbun add @najimu/ui\n```\n';

/** 言語ごとの、検索が読むファイル */
export const searchFile = (code: string | undefined): string => `search/${code ?? 'en'}.json`;

async function tocOf(docs: string, code?: string): Promise<Section[]> {
  const sections = await readSidebar(config, docs, code);
  return sections.map(({ text, collapsed, items }) => ({
    text,
    collapsed,
    items: items.map((item) => ({ text: item.text, path: pathOf(item.link.slice(1)) })),
  }));
}

export type Guide = {
  /** サイトに載せるページ（docs/ からのパス） */
  list: () => Promise<string[]>;
  build: (page: string) => Promise<Built>;
  /** 部品の絵の CSS を読むためのファイル（site/guide/bundle.ts の bundleMore） */
  more: string;
  missing: (assets: Assets) => string;
};

/** `temp` は途中のファイルを置く所で、部品が見つかるようにリポジトリの中にする */
export async function createGuide(docs: string, channel: Channel, temp: string): Promise<Guide> {
  const base = BASE + channel.path;
  const { label, menu, notice } = channel;
  // 型を読むのに 1 秒ほどかかるので、表のあるページまで待つ
  let described: ReadonlyMap<string, Described> | undefined;
  const describe = (): ReadonlyMap<string, Described> => (described ??= describeUi());
  const home = SITE + channel.path;
  const render = createRender({
    base,
    highlight: await createHighlight(),
    described: describe,
  });
  const days = await changedDays(docs);
  const shown = componentSections(await tocOf(docs)).flatMap(({ items }) => items);
  const { previews, css: more } = await drawPreviews(
    docs,
    shown.map(({ path }) => `${path}.md`),
    temp,
  );
  const names = await componentNames();
  const count = saidCount(names.length);
  const read = (page: string): Promise<string> => Bun.file(join(docs, page)).text();

  async function build(file: string): Promise<Built> {
    const { code, source } = translationOf(file) ?? { source: file };
    const [text, original, toc] = await Promise.all([read(file), read(source), tocOf(docs, code)]);
    const { html: written, title, headings, hero } = render(file, text);
    const own = { page: { base, code }, previews, toc };
    // 一覧はここで描いておく。スクリプトが無くても見られる
    const hole = `<div id="${ICONS}">`;
    const body = written
      .replace(hole, () => hole + renderToString(drawIcons(code)))
      .replace(TILES_HOLE, () => allTiles(own));
    const html =
      hero === undefined
        ? body
        : renderToString(
            h(Home, {
              base,
              code,
              hero,
              count,
              tiles: homeTiles(own),
              install: render(file, INSTALL).html,
              body,
            }),
          );
    const page: Page = {
      base,
      path: pathOf(file),
      code,
      title,
      headings,
      toc,
      updated: days.get(file),
      outdated: code !== undefined && !isCurrent(original, text),
      isHome: hero !== undefined,
      isGallery: written.includes(TILES_HOLE),
      channel: { label, menu, notice },
      search: base + searchFile(code),
    };
    return {
      file: file.replace(/\.md$/u, '.html'),
      page,
      text: written,
      markdown: () =>
        page.isHome
          ? undefined
          : pageMarkdown(config, {
              file,
              title,
              markdown: text,
              expand: expandProps(describe, code),
              home,
              url: home + page.path,
              version: channel.version,
            }),
      draw: ({ more: extra, ...assets }) => {
        const hasTiles = page.isHome || page.isGallery;
        return documentOf(
          page,
          renderToString(h(Shell, { page, html })),
          hasTiles && extra !== undefined ? { ...assets, more: extra } : assets,
        );
      },
    };
  }

  return {
    more,
    build,
    list: async () => {
      const pages = await originalPages(config, docs);
      const folders = ['', ...Object.keys(LOCALES).map((code) => `${code}/`)];
      return folders.flatMap((folder) => pages.map((page) => folder + page));
    },
    missing: (assets) =>
      documentOf(
        { base, title: '404' },
        renderToString(h(NotFound, { base, code: undefined })),
        assets,
      ),
  };
}
