/**
 * The class names have no hash (scripts/library/compile.ts), so two files of the same name in two packages
 * can give the same class. A page with both packages then gets the rules of one on the elements of the other.
 */
import { expect, test } from 'bun:test';
import { basename, join, resolve } from 'node:path';

import { fixNames, readCss } from '../../scripts/library/compile';

const PACKAGES = resolve(import.meta.dir, '../../packages');

test('no two packages give the same class to different things', async () => {
  const paths = [...new Bun.Glob('*/{src,jsx}/**/*.module.css').scanSync(PACKAGES)];
  const all = await Promise.all(
    paths.map(async (path) => {
      const css = await readCss(join(PACKAGES, path));
      const { names } = fixNames(basename(path, '.module.css'), css);
      return [...names.values()].map((name) => ({ name, path }));
    }),
  );
  const byName = Map.groupBy(all.flat(), ({ name }) => name);
  expect(byName.size).toBeGreaterThan(500);
  const shared = [...byName].filter(([, uses]) => uses.length > 1);
  expect(
    shared.map(([name, uses]) => `${name}: ${uses.map(({ path }) => path).join(', ')}`),
  ).toEqual([]);
});
