/** 部品の絵（apps/site/view/pictures.css）のクラスが、ガイドの画面のクラスと同じ名前にならない。 */
import { expect, test } from 'bun:test';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dir, '../..');

const classesIn = (css: string): string[] =>
  [...css.matchAll(/\.(?<name>g-[\w-]+)/gu)].map(({ groups }) => groups?.['name'] ?? '');

const read = (file: string): Promise<string> => Bun.file(join(root, file)).text();

const PICTURES = 'apps/site/view/pictures.css';

test('部品の絵のクラスは、ガイドの画面のクラスとぶつからない', async () => {
  const pictures = new Set(classesIn(await read(PICTURES)));
  const files = await Array.fromAsync(
    new Bun.Glob('{site,packages}/**/view/*.css').scan({ cwd: root }),
  );
  const others = await Promise.all(files.filter((file) => file !== PICTURES).map(read));
  const guide = classesIn(others.join('\n'));
  expect(pictures.size).toBeGreaterThan(5);
  expect(guide).toContain('g-code');
  expect([...new Set(guide)].filter((name) => pictures.has(name))).toEqual([]);
});
