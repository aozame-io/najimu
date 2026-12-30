/**
 * 部品の一覧に並べる、ページごとの小さな絵。ページの動く見本を、そのまま 1 回だけ描いた HTML を使う。
 * 見本を直せば絵も変わり、ページを足せば絵も増える。どの見本をどの大きさで使うかは pictures.ts。
 */
import { rm } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';

import { h, type ComponentType } from 'preact';
import { renderToString } from 'preact-render-to-string';

import { ownIds } from '../../../packages/docs/src/view/ownIds';
import { parseBlocks } from '../ui/blocks';
import { exampleKey } from '../ui/markdown';
import { PICTURES, type Picture } from './pictures';

/** 絵の HTML と、その大きさ */
type Preview = Pick<Picture, 'zoom' | 'width'> & { html: string };
/** ページのパス（`components/buttons`）→ 絵 */
export type Previews = ReadonlyMap<string, Preview>;

/** これより大きい HTML は、一覧を重くするので使わない（世界の地図は 100 KB、地球儀は 54 KB ある） */
const MOST = 60_000;

/** 見本は React で書いてある。サイトと同じ Preact で描く */
const asPreact = (code: string): string =>
  `/** @jsxImportSource preact */\n${code
    .replaceAll(/(?<=from '@najimu\/)icons\/react/gu, 'icons')
    .replaceAll(/(?<=from '@najimu\/[\w-]+\/)react(?=[/'])/gu, 'preact')
    .replaceAll("from 'react'", "from 'preact/compat'")}`;

/** 絵の中のリンクは押せないので、行き先を取る。よそのページや、無い見出しを指していることもある */
const withoutLinks = (html: string): string =>
  html.replaceAll(/<a [^>]*>/gu, (tag) => tag.replace(/ href="[^"]*"/u, ''));

/** ページの見本を `temp` に書いて、絵に使うものの場所を返す */
async function writeExamples(
  docs: string,
  page: string,
  temp: string,
  wanted: string | undefined,
): Promise<string | undefined> {
  const blocks = parseBlocks(page, await Bun.file(join(docs, page)).text());
  const shown = blocks.filter(({ attrs }) => attrs.has('file') && !attrs.has('project'));
  const live = shown.filter(({ attrs }) => attrs.has('live')).map(({ attrs }) => attrs.get('file'));
  const chosen = wanted === undefined ? live[0] : live.find((file) => file === `src/${wanted}.tsx`);
  if (wanted !== undefined && chosen === undefined)
    throw new Error(`${page} に動く見本 ${wanted} が無い（apps/site/guide/pictures.ts）`);
  const at = (file: string): string => join(temp, exampleKey(page), file);
  await Promise.all(
    shown.map(({ attrs, body }) => Bun.write(at(attrs.get('file') ?? ''), asPreact(body))),
  );
  return chosen === undefined ? undefined : at(chosen);
}

async function draw(
  { draw: own, isOpen = false }: Partial<Picture>,
  path: string | undefined,
  number: number,
): Promise<string | undefined> {
  if (own === undefined && path === undefined) return undefined;
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- docs/ の見本。どれも部品を 1 つ export する
  const Drawn = own ?? ((await import(path ?? '')) as { default: ComponentType }).default;
  const html = withoutLinks(renderToString(ownIds(h(Drawn, {}), `example${number}`)));
  if (html.length > MOST) throw new Error('絵にするには大きすぎる');
  return isOpen ? html.replaceAll('<details', '<details open') : html;
}

const nameOf = (page: string): string => page.replace(/\.md$/u, '');

/** `css` は、絵の中の部品の CSS を読むためのファイル（packages/docs が束ねる） */
export async function drawPreviews(
  docs: string,
  pages: readonly string[],
  temp: string,
): Promise<{ previews: Previews; css: string }> {
  await rm(temp, { recursive: true, force: true });
  const drawn = await Promise.all(
    pages.map(async (page, i) => {
      const picture = PICTURES[nameOf(page)];
      const path = await writeExamples(docs, page, temp, picture?.example);
      try {
        const html = await draw(picture ?? {}, path, i);
        return html === undefined ? [] : [{ page, path, html, picture }];
      } catch (error) {
        // 絵を決めたページは、描けないままにしない。ほかは、絵の代わりにアイコンを出す（tileList.tsx）
        if (picture === undefined) return [];
        throw new Error(`${page} の絵を描けない（apps/site/guide/pictures.ts）`, { cause: error });
      }
    }),
  );
  const found = drawn.flat();
  const css = join(temp, 'styles.ts');
  const own = ['../view/stage.tsx', './pictureParts.tsx'].map((file) =>
    resolve(import.meta.dir, file),
  );
  await Bun.write(
    css,
    [...own, ...found.flatMap(({ path }) => path ?? [])]
      .map((path) => `import ${JSON.stringify(path)};`)
      .join('\n'),
  );
  return {
    previews: new Map(
      found.map(({ page, html, picture }) => [
        nameOf(page),
        { html, zoom: picture?.zoom ?? 0.72, width: picture === undefined ? 240 : picture.width },
      ]),
    ),
    css,
  };
}

const ROOT = resolve(import.meta.dir, '../../..');
const TEMP = join(ROOT, 'apps/site/.build/cache/previews');
/** 絵の中の部品の CSS。リポジトリの頭から（apps/site/docs.config.ts） */
export const PREVIEW_STYLES = `./${relative(ROOT, join(TEMP, 'styles.ts'))}`;

let drawn: Promise<{ previews: Previews; css: string }> | undefined;

/** 部品のページの絵。1 回だけ描く。途中のファイルは、部品が見つかるようにリポジトリの中に置く */
export async function previews(): Promise<Previews> {
  drawn ??= (async () => {
    const docs = join(ROOT, 'docs');
    const found = await Promise.all(
      ['*.md', 'components/*.md'].map((pages) =>
        Array.fromAsync(new Bun.Glob(pages).scan({ cwd: docs })),
      ),
    );
    return drawPreviews(docs, found.flat().toSorted(), TEMP);
  })();
  const { previews: all } = await drawn;
  return all;
}
