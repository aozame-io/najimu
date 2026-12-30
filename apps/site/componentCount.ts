/**
 * 部品が何種類あるか。使う人から見て 1 つの部品を、「カタログに、その部品の名前のページがあるもの」と決めて数える。
 *
 * `TabList` のような組み立てのための部品や、`IconButton` のように親の部品のページに並ぶものは、別に数えない。
 * 見本の画面（Examples）と、レイアウトや文字のように何種類かをまとめたページも入らないので、少なめの数になる。
 */
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dir, '..');
/** 部品ではないもの。アプリを包む所 */
const NOT_COUNTED = new Set(['UiProvider']);

const filesIn = (pattern: string): Promise<string[]> =>
  Array.fromAsync(new Bun.Glob(pattern).scan({ cwd: ROOT, absolute: true }));

/** どれかのパッケージが React に出している、大文字で始まる名前 */
async function exportedNames(): Promise<Set<string>> {
  const packages = await filesIn('packages/*/package.json');
  const all = await Promise.all(
    packages.map(async (path) => {
      const written = await Bun.file(path).text();
      const entry = /"\.\/react": "(?<entry>[^"]+)"/u.exec(written)?.groups?.['entry'];
      if (entry === undefined) return [];
      const source = await Bun.file(join(path, '..', entry)).text();
      return [...source.matchAll(/export \{(?<names>[^}]*)\}/gu)].flatMap(({ groups }) =>
        (groups?.['names'] ?? '').split(',').map((name) => name.trim()),
      );
    }),
  );
  return new Set(all.flat().filter((name) => /^[A-Z]\w*$/u.test(name)));
}

/** カタログのページの題名の、最後の 1 語（`Components/Button` の `Button`） */
async function pageNames(): Promise<(string | undefined)[]> {
  const stories = await filesIn('packages/catalog/stories/**/*.stories.tsx');
  return Promise.all(
    stories.map(async (path) => {
      const title = /\btitle: '(?<title>[^'/]+(?:\/[^'/]+)+)'/u.exec(await Bun.file(path).text());
      return title?.groups?.['title']?.split('/').at(-1);
    }),
  );
}

export async function componentNames(): Promise<string[]> {
  const [exported, pages] = await Promise.all([exportedNames(), pageNames()]);
  return [...new Set(pages)]
    .filter((name) => name !== undefined)
    .filter((name) => exported.has(name) && !NOT_COUNTED.has(name))
    .toSorted();
}

/** 「170 種類を超える」と言える、10 きざみの数 */
export const saidCount = (count: number): number => Math.floor((count - 1) / 10) * 10;
