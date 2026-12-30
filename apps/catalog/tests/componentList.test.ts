/** The list of components in the catalog says what is really there. */
import { expect, test } from 'bun:test';
import { join } from 'node:path';

import { GROUPS } from '../docs/componentList';
import { buildCatalog, CATALOG } from './built';

const PACKAGES = join(CATALOG, '../../packages');
const all = Object.values(GROUPS).flat();

/** The names that the packages hand on, such as `Button`. Types are not among them. */
async function publicNames(): Promise<string[]> {
  const files = await Array.fromAsync(new Bun.Glob('*/src/**/index.ts').scan(PACKAGES));
  const texts = await Promise.all(files.map((file) => Bun.file(join(PACKAGES, file)).text()));
  return [...texts.join('\n').matchAll(/export \{(?<list>[^}]*)\}/gu)].flatMap((found) =>
    (found.groups?.['list'] ?? '')
      .split(',')
      .map((name) => name.trim())
      .filter((name) => /^[A-Z]\w*$/u.test(name)),
  );
}

test('each component that the list has is exported', async () => {
  const exported = new Set(await publicNames());
  const have = all.flatMap((part) => part.have ?? []);
  expect(have.length).toBeGreaterThan(20);
  expect(have.filter((name) => !exported.has(name))).toEqual([]);
});

test('the page shows every group, and no title twice', async () => {
  const page = await Bun.file(join(CATALOG, 'docs/Components.mdx')).text();
  const shown = [...page.matchAll(/componentTable\('(?<group>[^']+)'\)/gu)].map(
    (found) => found.groups?.['group'],
  );
  expect(shown).toEqual(Object.keys(GROUPS));
  expect(new Set(all.map((part) => part.title)).size).toBe(all.length);
});

/** What a page draws nothing with: an error, the constants, and the styles of a server's page. */
const isPart = (name: string): boolean => /(?:Error|Styles)$|^[A-Z_]+$/u.test(name);

/** What AI agents read (`soroe tools docs show`) comes from the metas, not from what stories draw. */
test('each public component is the component or a subcomponent of a story file', async () => {
  const { components } = await buildCatalog();
  const documented = new Set([
    ...components.map(({ name }) => name),
    ...components.flatMap(({ subcomponents = {} }) => Object.keys(subcomponents)),
  ]);
  const names = await publicNames();
  expect(names.length).toBeGreaterThan(60);
  expect(names.filter((name) => !documented.has(name) && !isPart(name))).toEqual([]);
});
