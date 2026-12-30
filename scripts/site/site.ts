/**
 * 公開するサイト（ガイドとカタログとサンプルアプリ）を apps/site/.build/dist に作る（`mise run site:build`）。
 * main に入ると .github/workflows/site.yml がこれを GitHub Pages に出す。
 *
 * 切れたリンク、見出しの無い `#…` のリンク、目次（docs/README.md）に無いページ、訳（docs/ja・docs/zh）と
 * 原文の食い違い、カタログに無い見本へのリンクで落ちる。
 * よそのサイトへのリンクは見ない。向こうの都合で落ちると、直す所の無い PR まで止まる。
 */
import { cp } from 'node:fs/promises';
import { join, resolve } from 'node:path';

import { buildDocs } from '@najimu/docs';

import { buildSamples } from '../../apps/samples/build';
import { deadCatalogLinks } from '../../apps/site/catalogLinks';
import config from '../../apps/site/docs.config';
import { previews } from '../../apps/site/guide/previews';
import { linkJapaneseFont, writeJapaneseFont } from '../../apps/site/japaneseFont';
import { APPS_DIR, BASE, CATALOG_DIR, EXAMPLES_DIR, VIDEO_DIR } from '../../apps/site/meta';
import { buildExamples } from '../../apps/site/ui/examples';
import { headingProblems, inspectTranslations } from '../docs/docsTranslations';

const root = resolve(import.meta.dir, '../..');
const docs = join(root, 'docs');

function stopOn(found: readonly string[]): void {
  if (found.length === 0) return;
  console.error(found.join('\n'));
  process.exit(1);
}

const translations = await inspectTranslations();
stopOn(translations.problems);
translations.notices.forEach((notice) => {
  console.warn(notice);
});

// 部品の絵と、その CSS。ガイドの設定（apps/site/docs.config.ts）が読む
await previews();
// 切れたリンクと、目次に無いページでも落ちる。出す所を作り直すので、カタログなどは後から入れる
const { out: dist, channel } = await buildDocs(config, { root });
const base = BASE + channel.path;
stopOn(await headingProblems(translations.current, dist));
const packed = join(root, 'apps/site/.build/cache/ui-examples');
await buildExamples(docs, join(dist, EXAMPLES_DIR), packed);
// 上で npm の形にした部品を、そのまま使う
await buildSamples(join(dist, APPS_DIR), packed);
await writeJapaneseFont(root, dist);
await cp(join(root, 'apps/site/video'), join(dist, VIDEO_DIR), { recursive: true });
const catalog = join(dist, CATALOG_DIR);
await Bun.$`bunx --bun soroe build -o ${catalog}`.cwd(join(root, 'apps/catalog'));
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
