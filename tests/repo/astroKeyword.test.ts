import { expect, test } from 'bun:test';
import { join, resolve } from 'node:path';

const PACKAGES = resolve(import.meta.dir, '../../packages');

/** Astro のページに置く部品の無いもの。ガイドを作るコマンドの docs、絵だけの icons、色などの CSS だけの theme、写真を変換するだけの heic */
const WITHOUT_PARTS = new Set(['docs', 'heic', 'icons', 'theme']);

/**
 * Astro は、package.json の keywords に `astro` があるパッケージだけを自分でまとめる。無いと Node.js に読ませるので、
 * `astro build` のあとで、アイランドの外の部品の CSS が消える（`astro dev` では消えない）。
 * `astro-component` と `withastro` でもまとまるが、astro.build の一覧にパッケージが全部載るので使わない。
 */
test('部品のあるパッケージは、Astro がまとめるように keywords に astro がある', async () => {
  const files = await Array.fromAsync(new Bun.Glob('*/pack.ts').scan({ cwd: PACKAGES }));
  const names = files
    .map((file) => file.replace(/[\\/]pack\.ts$/u, ''))
    .filter((name) => !WITHOUT_PARTS.has(name))
    .toSorted();
  expect(names).toContain('ui');
  const keywords = await Promise.all(
    names.map(async (name) => {
      const text = await Bun.file(join(PACKAGES, name, 'package.json')).text();
      return (/"keywords": \[([^\]]*)\]/u.exec(text)?.[1] ?? '').split(/[\s,]+/u);
    }),
  );
  expect(names.filter((_, i) => keywords[i]?.includes('"astro"') !== true)).toEqual([]);
  expect(keywords.flat()).not.toContain('"astro-component"');
  expect(keywords.flat()).not.toContain('"withastro"');
});
