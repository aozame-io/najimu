/** ガイドのうち、Najimu だけのもの（site/guide/）。ページを作る所は packages/docs/tests、画面の動きは e2e/guide.spec.ts */
import { describe, expect, test } from 'bun:test';
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';

import { h } from 'preact';
import { renderToString } from 'preact-render-to-string';

import { breakable, withCode } from '../../site/guide/phrases';
import { drawPreviews } from '../../site/guide/previews';
import { allTiles, componentSections } from '../../site/guide/tiles';

const BASE = '/najimu/main/';
const TOC = [
  { text: 'はじめに', items: [{ text: 'フォーム', path: 'ja/forms' }] },
  {
    text: '基本',
    items: [
      { text: '一覧', path: 'ja/components/' },
      { text: 'ボタン', path: 'ja/components/buttons' },
      { text: 'カメラ', path: 'ja/components/camera' },
    ],
  },
  { text: 'その他', items: [{ text: 'FAQ', path: 'ja/faq' }] },
];

describe('部品の絵', () => {
  const live = (body: string, file = 'src/A.tsx') =>
    `\`\`\`tsx file=${file} live\n${body}\n\`\`\`\n`;
  const draw = async (pages: Record<string, string>) => {
    // 見本が部品を見つけられるように、リポジトリの中に置く
    const build = resolve(import.meta.dir, '../../site/.build');
    await mkdir(build, { recursive: true });
    const root = await mkdtemp(join(build, 'test-'));
    try {
      await Promise.all(
        Object.entries(pages).map(([page, text]) => Bun.write(join(root, 'docs', page), text)),
      );
      return await drawPreviews(join(root, 'docs'), Object.keys(pages), join(root, 'temp'));
    } finally {
      await rm(root, { recursive: true });
    }
  };

  test('最初の動く見本を描く。描けないものと、大きすぎるものは絵にしない', async () => {
    const { previews } = await draw({
      'links.md': live(
        `import { Link } from '@najimu/ui/react';\nexport default () => <Link href="/none">Terms</Link>;`,
      ),
      'broken.md': live(`export default () => { throw new Error('no'); };`),
      'big.md': live(`export default () => <p>{'a'.repeat(50_000)}</p>;`),
      'text.md': '# Only text\n',
    });
    expect([...previews.keys()]).toEqual(['links']);
    expect(previews.get('links')).toContain('Terms');
    // 絵の中のリンクは押せない
    expect(previews.get('links')).not.toContain('href');
  });

  test('一覧は、その他を除いた部品の見出しごとに並び、絵の無いものはアイコンになる', () => {
    expect(componentSections(TOC).map(({ text }) => text)).toEqual(['基本']);
    const previews = new Map([['components/buttons', '<b>drawn</b>']]);
    const html = allTiles({ base: BASE, previews, toc: TOC });
    expect(html).toContain('<h2>基本</h2>');
    expect(html).toContain('<b>drawn</b>');
    expect(html).toContain(`<a href="${BASE}ja/components/camera">カメラ</a>`);
    expect(html.match(/<svg/gu)).toHaveLength(1);
    expect(html).not.toContain('一覧');
  });
});

test('文の中の印を要素にする', () => {
  expect(renderToString(h('p', {}, breakable('a<wbr>b')))).toBe('<p>a<wbr/>b</p>');
  expect(renderToString(h('p', {}, withCode('a `b` c')))).toBe('<p>a <code>b</code> c</p>');
});
