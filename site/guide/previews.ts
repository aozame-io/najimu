/**
 * 部品の一覧に並べる、ページごとの小さな絵。各ページの最初の動く見本を、そのまま 1 回だけ描いた HTML を使う。
 * 絵を別に作らないので、見本を直せば絵も変わり、ページを足せば絵も増える。
 */
import { rm } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';

import { h, type ComponentType } from 'preact';
import { renderToString } from 'preact-render-to-string';

import { ownIds } from '../../packages/docs/src/view/ownIds';
import { parseBlocks } from '../ui/blocks';
import { exampleKey } from '../ui/markdown';

/** ページのパス（`components/buttons`）→ 絵の HTML */
export type Previews = ReadonlyMap<string, string>;

/** これより大きい HTML は、一覧を重くするので使わない（世界地図は 100 KB ある） */
const MOST = 40_000;

/** 見本は React で書いてある。サイトと同じ Preact で描く */
const asPreact = (code: string): string =>
  `/** @jsxImportSource preact */\n${code
    .replaceAll(/(?<=from '@najimu\/)icons\/react/gu, 'icons')
    .replaceAll(/(?<=from '@najimu\/[\w-]+\/)react(?=[/'])/gu, 'preact')
    .replaceAll("from 'react'", "from 'preact/compat'")}`;

/** 絵の中のリンクは押せないので、行き先を取る。よそのページや、無い見出しを指していることもある */
const asPicture = (html: string): string =>
  html.replaceAll(/<a [^>]*>/gu, (tag) => tag.replace(/ href="[^"]*"/u, ''));

/** ページの最初の見本を `temp` に書いて、その場所を返す */
async function writeFirst(docs: string, page: string, temp: string): Promise<string | undefined> {
  const blocks = parseBlocks(page, await Bun.file(join(docs, page)).text());
  const shown = blocks.filter(({ attrs }) => attrs.has('file') && !attrs.has('project'));
  const first = shown.find(({ attrs }) => attrs.has('live'))?.attrs.get('file');
  const at = (file: string): string => join(temp, exampleKey(page), file);
  await Promise.all(
    shown.map(({ attrs, body }) => Bun.write(at(attrs.get('file') ?? ''), asPreact(body))),
  );
  return first === undefined ? undefined : at(first);
}

async function drawExample(path: string, number: number): Promise<string | undefined> {
  try {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- docs/ の見本。どれも部品を 1 つ export する
    const { default: Example } = (await import(path)) as { default: ComponentType };
    const html = asPicture(renderToString(ownIds(h(Example, {}), `example${number}`)));
    return html.length > MOST ? undefined : html;
  } catch {
    // React にしか無いものを使う見本。絵の代わりにアイコンを出す（site/guide/tiles.tsx）
    return undefined;
  }
}

/** `css` は、絵の中の部品の CSS を読むためのファイル（packages/docs が束ねる） */
export async function drawPreviews(
  docs: string,
  pages: readonly string[],
  temp: string,
): Promise<{ previews: Previews; css: string }> {
  await rm(temp, { recursive: true, force: true });
  const paths = await Promise.all(pages.map((page) => writeFirst(docs, page, temp)));
  const drawn = await Promise.all(
    pages.map(async (page, i) => {
      const path = paths[i];
      const html = path === undefined ? undefined : await drawExample(path, i);
      return html === undefined || path === undefined ? [] : [{ page, path, html }];
    }),
  );
  const found = drawn.flat();
  const css = join(temp, 'styles.ts');
  const stage = resolve(import.meta.dir, '../view/stage.tsx');
  await Bun.write(
    css,
    [stage, ...found.map(({ path }) => path)]
      .map((path) => `import ${JSON.stringify(path)};`)
      .join('\n'),
  );
  return {
    previews: new Map(found.map(({ page, html }) => [page.replace(/\.md$/u, ''), html])),
    css,
  };
}

const ROOT = resolve(import.meta.dir, '../..');
const TEMP = join(ROOT, 'site/.build/cache/previews');
/** 絵の中の部品の CSS。リポジトリの頭から（site/docs.config.ts） */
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
