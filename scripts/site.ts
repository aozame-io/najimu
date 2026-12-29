/**
 * 公開するサイト（ガイドとカタログとサンプルアプリ）を site/.vitepress/dist に作る（`mise run site:build`）。
 * main に入ると .github/workflows/site.yml がこれを GitHub Pages に出す。
 *
 * 切れたリンクは VitePress が、見出しの無い `#…` のリンク、目次（docs/README.md）に無いページ、
 * 訳（docs/ja・docs/zh）と原文の食い違い、カタログに無い見本へのリンクはこのスクリプトが落とす。
 * よそのサイトへのリンクは見ない。向こうの都合で落ちると、直す所の無い PR まで止まる。
 */
import { join, resolve } from 'node:path';

import { buildSamples } from '../samples/build';
import { deadCatalogLinks } from '../site/catalogLinks';
import { currentChannel } from '../site/channels';
import { deadAnchors, englishPages, readSidebar } from '../site/docs';
import { linkJapaneseFont, writeJapaneseFont } from '../site/japaneseFont';
import { LLMS_FILE, llmsPages, llmsText, withProps } from '../site/llms';
import { ENGLISH } from '../site/locales';
import { APPS_DIR, BASE, CATALOG_DIR, SITE } from '../site/meta';
import { buildExamples } from '../site/ui/examples';
import { EXAMPLES_DIR } from '../site/ui/markdown';
import { describeUi } from '../site/ui/props';
import { headingProblems, inspectTranslations } from './docsTranslations';

const root = resolve(import.meta.dir, '..');
const docs = join(root, 'docs');
const dist = join(root, 'site/.vitepress/dist');

/** 目次に出さないページ。トップページだけ */
const UNLISTED = new Set(['index.md']);

async function problems(): Promise<string[]> {
  const sidebar = await readSidebar(docs);
  const listed = new Set(sidebar.flatMap(({ items }) => items.map(({ link }) => link.slice(1))));
  const pages = await englishPages(docs);
  return pages
    .filter((page) => !listed.has(page) && !UNLISTED.has(page))
    .map((page) => `docs/${page} が目次（docs/README.md）に無い`);
}

/** llms.txt と、そこから行く Markdown（docs/ のページに props の表を足したもの）を出力に置く。AI は HTML よりこちらを読む */
async function writeLlms(home: string): Promise<void> {
  const sections = await readSidebar(docs);
  await Bun.write(join(dist, LLMS_FILE), llmsText(home, ENGLISH.description, sections));
  const described = describeUi();
  await Promise.all(
    llmsPages(sections).map(async (page) => {
      const markdown = await Bun.file(join(docs, page)).text();
      await Bun.write(join(dist, page), withProps(markdown, described));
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

// VitePress が dist を作り直すので、カタログは後から入れる
const built = await Bun.$`bunx --bun vitepress build site`.cwd(root).nothrow();
if (built.exitCode !== 0) process.exit(built.exitCode);
const files = await Array.fromAsync(new Bun.Glob('**/*.html').scan({ cwd: dist }));
const html = new Map(
  await Promise.all(
    files.map(async (file) => [file, await Bun.file(join(dist, file)).text()] as const),
  ),
);
const channel = currentChannel(process.env);
const base = BASE + channel.path;
stopOn([...(await headingProblems(translations.current, dist)), ...deadAnchors(html, base)]);
const packed = join(root, 'site/.vitepress/cache/ui-examples');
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
