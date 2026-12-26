import { expect, test } from 'bun:test';

import { deadOwnLinks } from '../../site/ownLinks';

test('このリポジトリとサイトへの絶対 URL は、行き先が無ければ見つける。よそのサイトは見ない', async () => {
  const text = [
    '[a](https://github.com/aozame-io/najimu/blob/main/docs/a.md#top). [b](https://github.com/aozame-io/najimu/tree/main/docs/b)',
    '[a](https://aozame-io.github.io/najimu/a) https://aozame-io.github.io/najimu/ [b](https://aozame-io.github.io/najimu/b)',
    '[s](https://aozame-io.github.io/najimu/catalog/?path=/story/a--one) [t](https://aozame-io.github.io/najimu/catalog/?path=/docs/gone--docs)',
    'https://github.com/aozame-io/najimu/issues https://example.com/gone',
  ].join('\n');
  const dead = await deadOwnLinks(new Map([['x.md', text]]), {
    inRepo: (path) => Promise.resolve(path === 'docs/a.md'),
    inSite: (path) => Promise.resolve(['', 'a'].includes(path)),
    entries: new Set(['a--one']),
  });
  expect(dead).toEqual([
    'x.md の https://github.com/aozame-io/najimu/tree/main/docs/b の行き先が無い',
    'x.md の https://aozame-io.github.io/najimu/b の行き先が無い',
    'x.md の https://aozame-io.github.io/najimu/catalog/?path=/docs/gone--docs の行き先が無い',
  ]);
});
