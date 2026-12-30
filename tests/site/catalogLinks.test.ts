import { expect, test } from 'bun:test';

import { deadCatalogLinks } from '../../apps/site/catalogLinks';

test('カタログに無い見本へのリンクを見つける', () => {
  const catalog = 'https://aozame-io.github.io/najimu/catalog/';
  const text = `[a](${catalog}?path=/story/a--one) [b](${catalog}?path=/docs/gone--docs) ${catalog}`;
  expect(deadCatalogLinks(new Map([['x.md', text]]), new Set(['a--one']))).toEqual([
    `x.md の ${catalog}?path=/docs/gone--docs の行き先が無い`,
  ]);
});
