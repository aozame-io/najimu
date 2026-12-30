/**
 * AI が最初に読む一覧（llms.txt）と、1 つずつの短いページ（parts/）に、npm に出している部品と関数がそろっているか。
 * 作るのは packages/docs/src/parts.ts、Najimu の分は apps/site/parts.ts。
 */
import { beforeAll, expect, test } from 'bun:test';
import { join, resolve } from 'node:path';

import { originalPages, type Part, partsOf, readSidebar } from '@najimu/docs';

import docs from '../../apps/site/docs.config';
import { LOCALES } from '../../apps/site/locales';
import { exportedParts, UNWRITTEN } from '../../apps/site/parts';

const DOCS = resolve(import.meta.dir, '../../docs');
const PACKAGES = resolve(import.meta.dir, '../../packages');
const { parts: options } = docs;

let pages: Map<string, string>;
let found: Map<string, Part>;
beforeAll(async () => {
  if (options === undefined) throw new Error('docs.config.ts に parts が無い');
  const all = await originalPages(docs, DOCS);
  const files = all.filter(options.canHave);
  pages = new Map(
    await Promise.all(
      files.map(async (file) => [file, await Bun.file(join(DOCS, file)).text()] as const),
    ),
  );
  found = new Map(partsOf(options, pages).map((part) => [part.name, part]));
});

test('部品と関数のどれにも、短いページがある', () => {
  expect(found.size).toBeGreaterThan(400);
  expect(options?.names().filter((name) => !found.has(name))).toEqual([]);
});

test('まだ書いていないことにした関数は、本当に書いていない', () => {
  const texts = [...pages.values()].join('\n');
  expect(UNWRITTEN.filter((name) => !exportedParts().has(name))).toEqual([]);
  expect(UNWRITTEN.filter((name) => texts.includes(`\`${name}\``))).toEqual([]);
});

test('import 元のパッケージがある', async () => {
  const folders = new Set(
    Array.from(exportedParts().values(), ({ from }) => from.split('/')[1] ?? ''),
  );
  const there = await Promise.all(
    [...folders].map((folder) => Bun.file(join(PACKAGES, folder, 'package.json')).exists()),
  );
  expect(there).not.toContain(false);
});

test.each([
  ['Tree', 'components/data.md'],
  ['Menu', 'components/overlays.md'],
  ['BarChart', 'charts.md'],
  ['useToast', 'components/feedback.md'],
  ['Button', 'components/buttons.md'],
])('%s は、それを説明しているページから取る', (name, page) => {
  expect(found.get(name)?.page).toBe(page);
});

test('頭に import と関数の形があり、props に出てくる型の表も付く', () => {
  expect(found.get('Button')?.markdown).toStartWith(
    "```ts\nimport { Button } from '@najimu/ui/react';\n```\n",
  );
  expect(found.get('formatBytes')?.markdown).toContain(
    'function formatBytes(bytes: number, locale?: string): string',
  );
  // 型の表は、別の節（Funnel）にある
  expect(found.get('DonutChart')?.markdown).toMatch(/^<!-- props: .*\bChartItem\b.* -->$/mu);
  // ページ全体に要るパッケージは、この部品には要らない
  expect(found.get('Tree')?.markdown).not.toContain('install.md#packages');
});

test('いちばん長いページの部品でも、短く読める', () => {
  const whole = pages.get('charts.md')?.length ?? 0;
  expect(found.get('Gauge')?.markdown.length).toBeLessThan(whole / 10);
});

test.each([undefined, ...Object.keys(LOCALES)])(
  '目次のどのページにも、ひとこと説明がある: %p',
  async (code) => {
    const sections = await readSidebar(docs, DOCS, code);
    const items = sections.flatMap((section) => section.items);
    expect(items.length).toBeGreaterThan(70);
    expect(items.filter(({ about }) => about === undefined)).toEqual([]);
  },
);
