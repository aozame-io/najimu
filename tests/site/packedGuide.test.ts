/** `@najimu/ui` に入れる英語のガイド（`node_modules/@najimu/ui/docs/`） */
import { afterAll, beforeAll, expect, test } from 'bun:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

import { exportedParts } from '../../apps/site/parts';
import { writeGuide } from '../../scripts/library/guide';

let out: string;
const texts = new Map<string, string>();
beforeAll(async () => {
  out = await mkdtemp(join(tmpdir(), 'najimu-guide-'));
  await writeGuide(out, '9.9.9-alpha.1');
  const files = await Array.fromAsync(new Bun.Glob('**/*').scan({ cwd: join(out, 'docs') }));
  await Promise.all(
    files.map(async (file) => texts.set(file, await Bun.file(join(out, 'docs', file)).text())),
  );
}, 30_000);
afterAll(() => rm(out, { recursive: true, force: true }));

test('出している部品と関数の名前が、全部目次にある', () => {
  const list = texts.get('llms.txt') ?? '';
  expect([...exportedParts().keys()].filter((name) => !list.includes(`\`${name}\``))).toEqual([]);
});

test('ファイルへのリンクの先が、全部ある', () => {
  const lost = [...texts].flatMap(([file, text]) =>
    Array.from(text.matchAll(/\]\((?<to>[^\s()#:]+\.md)[)#]/gu), ([, to = '']) =>
      resolve('/', dirname(file), to).slice(1),
    )
      .filter((to) => !texts.has(to))
      .map((to) => `${file}: ${to}`),
  );
  expect(lost).toEqual([]);
});

test('props の表と版があり、その版のサイトを指す', () => {
  const page = texts.get('components/data.md') ?? '';
  expect(page).toContain('najimu: 9.9.9-alpha.1');
  expect(page).toContain('url: https://aozame-io.github.io/najimu/alpha/components/data');
  expect(page).toContain('| `rows` (required) |');
  expect(page).not.toContain('<!-- props');
});

test('大きくなりすぎない（npm で入れる全員がダウンロードする）', () => {
  const all = [...texts.values()].join('\n');
  expect(Bun.gzipSync(all, { level: 9 }).length).toBeLessThan(450_000);
});
