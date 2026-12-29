/** The sidebar of the catalog: nothing falls out of its order, and the headings are those of the guide. */
import { expect, test } from 'bun:test';
import { join } from 'node:path';

import type { StorySortOrder } from '@soroe/soroe';

import { ORDER } from '../order';
import { TITLES } from '../texts/labels';
import { buildCatalog, CATALOG } from './built';

/** The whole titles that an order names: `Data/Charts/BarChart`, not `Data/Charts`. */
function titlesOf(order: StorySortOrder, before = ''): string[] {
  return order.flatMap((one, i) => {
    if (typeof one !== 'string') return [];
    const next = order[i + 1];
    return Array.isArray(next) ? titlesOf(next, `${before}${one}/`) : [before + one];
  });
}

test('every page has its place in the order, and the sidebar follows it', async () => {
  const { entries } = await buildCatalog();
  // Welcome opens the catalog, and the icons are not right below it
  expect([...new Set(entries.map(({ title }) => title))]).toEqual(titlesOf(ORDER));
  expect(entries[0]?.title).toBe('Welcome');
});

test('the headings of the components are those of the guide, in each language', async () => {
  const headings = async (folder: string): Promise<string[]> => {
    const text = await Bun.file(join(CATALOG, '../../docs', folder, 'README.md')).text();
    return [...text.matchAll(/^## (?<name>.+)$/gmu)].map(({ groups }) => groups?.['name'] ?? '');
  };
  const ours = ORDER.filter((one) => typeof one === 'string');
  const parts = ours.slice(ours.indexOf('Components'));
  const guide = await headings('');
  const start = guide.indexOf('Components');
  expect(parts).toEqual(guide.slice(start, start + parts.length));
  await Promise.all(
    ['ja', 'zh'].map(async (language) => {
      const translated = await headings(language);
      expect(parts.map((name) => TITLES[language]?.[name])).toEqual(
        translated.slice(start, start + parts.length),
      );
    }),
  );
});
