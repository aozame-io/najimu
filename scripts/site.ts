/**
 * 公開するサイト（ガイドとカタログとサンプルアプリ）を site/.build/dist に作る（`mise run site:build`）。
 * main に入ると .github/workflows/site.yml がこれを GitHub Pages に出す。
 *
 * 切れたリンク、見出しの無い `#…` のリンク、目次（docs/README.md）に無いページ、訳（docs/ja・docs/zh）と
 * 原文の食い違い、カタログに無い見本へのリンクで落ちる。
 * よそのサイトへのリンクは見ない。向こうの都合で落ちると、直す所の無い PR まで止まる。
 */
import { join, resolve } from 'node:path';

import { deadLinks, LLMS_FILE, llmsText, originalPages, readSidebar } from '@najimu/docs';

import { buildSamples } from '../samples/build';
import { deadCatalogLinks } from '../site/catalogLinks';
import { currentChannel } from '../site/channels';
import config from '../site/docs.config';
import { buildGuide } from '../site/guide/build';
import { linkJapaneseFont, writeJapaneseFont } from '../site/japaneseFont';
import { LOCALES, wordsIn } from '../site/locales';
import { APPS_DIR, BASE, CATALOG_DIR, EXAMPLES_DIR, SITE } from '../site/meta';
import { buildExamples } from '../site/ui/examples';
import { headingProblems, inspectTranslations } from './docsTranslations';

const root = resolve(import.meta.dir, '..');
const docs = join(root, 'docs');
const dist = join(root, 'site/.build/dist');

/** 目次に出さないページ。トップページだけ */
const UNLISTED = new Set(['index.md']);

async function problems(): Promise<string[]> {
  const sidebar = await readSidebar(config, docs);
  const listed = new Set(sidebar.flatMap(({ items }) => items.map(({ link }) => link.slice(1))));
  const pages = await originalPages(config, docs);
  return pages
    .filter((page) => !listed.has(page) && !UNLISTED.has(page))
    .map((page) => `docs/${page} が目次（docs/README.md）に無い`);
}

/** AI が最初に読む一覧を、言語ごとに置く。リンク先の Markdown は buildGuide が書いてある */
async function writeLlms(home: string): Promise<void> {
  await Promise.all(
    [undefined, ...Object.keys(LOCALES)].map(async (code) => {
      const text = llmsText(
        config,
        home,
        wordsIn(code).description,
        await readSidebar(config, docs, code),
      );
      await Bun.write(join(dist, code ?? '', LLMS_FILE), text);
    }),
  );
}

function stopOn(found: readonly string[]): void {
  if (found.length === 0) return;
  console.error(found.join('\n'));
  process.exit(1);
}

const translations = await inspectTranslations();
stopOn([...(await problems()), ...translations.problems]);
translations.notices.forEach((notice) => {
  console.warn(notice);
});

const channel = currentChannel(process.env);
// dist を作り直すので、カタログは後から入れる
await buildGuide(docs, dist, channel, join(root, 'site/.build/cache/previews'));
const files = await Array.fromAsync(new Bun.Glob('**/*.html').scan({ cwd: dist }));
const markdown = await Array.fromAsync(new Bun.Glob('**/*.md').scan({ cwd: dist }));
const html = new Map(
  await Promise.all(
    files.map(async (file) => [file, await Bun.file(join(dist, file)).text()] as const),
  ),
);
const base = BASE + channel.path;
stopOn([
  ...(await headingProblems(translations.current, dist)),
  ...deadLinks(config, html, base, markdown).map(
    ({ page, href }) => `${page} の ${href} の行き先が無い`,
  ),
]);
const packed = join(root, 'site/.build/cache/ui-examples');
await buildExamples(docs, join(dist, EXAMPLES_DIR), packed);
// 上で npm の形にした部品を、そのまま使う
await buildSamples(join(dist, APPS_DIR), packed);
await writeJapaneseFont(root, dist);
await writeLlms(SITE + channel.path);
const catalog = join(dist, CATALOG_DIR);
await Bun.$`bunx --bun soroe build -o ${catalog}`.cwd(join(root, 'packages/catalog'));
await linkJapaneseFont(catalog, base);

// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- 上の soroe build が書いた目次
const { entries } = (await Bun.file(join(catalog, 'index.json')).json()) as { entries: object };
const written = await Array.fromAsync(
  new Bun.Glob('{README.md,packages/*/README.md,docs/**/*.md}').scan({ cwd: root }),
);
const texts = await Promise.all(
  written.map(async (file) => [file, await Bun.file(join(root, file)).text()] as const),
);
stopOn(deadCatalogLinks(new Map(texts), new Set(Object.keys(entries))));
