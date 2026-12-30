/** ガイドのうち、Najimu だけのもの（apps/site/guide/）。ページを作る所は packages/docs/tests、画面の動きは e2e/guide.spec.ts */
import { describe, expect, test } from 'bun:test';
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';

import { h } from 'preact';
import { renderToString } from 'preact-render-to-string';

import { breakable, withCode } from '../../apps/site/guide/phrases';
import { PICTURES } from '../../apps/site/guide/pictures';
import { drawPreviews } from '../../apps/site/guide/previews';
import { allTiles, componentSections } from '../../apps/site/guide/tiles';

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
    const build = resolve(import.meta.dir, '../../apps/site/.build');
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
      'big.md': live(`export default () => <p>{'a'.repeat(70_000)}</p>;`),
      'text.md': '# Only text\n',
    });
    expect([...previews.keys()]).toEqual(['links']);
    expect(previews.get('links')?.html).toContain('Terms');
    // 絵の中のリンクは押せない
    expect(previews.get('links')?.html).not.toContain('href');
  });

  test('どの部品のページにも、選んだ絵がある', async () => {
    const docs = resolve(import.meta.dir, '../../docs');
    const pages = await Array.fromAsync(new Bun.Glob('components/*.md').scan({ cwd: docs }));
    const names = pages.map((page) => page.replace(/\.md$/u, ''));
    expect(names.filter((name) => name !== 'components/index' && !(name in PICTURES))).toEqual([]);
    const written = Object.keys(PICTURES).map((name) =>
      Bun.file(join(docs, `${name}.md`)).exists(),
    );
    expect(await Promise.all(written)).not.toContain(false);
  });

  test('一覧は、その他を除いた部品の見出しごとに並び、絵の無いものはアイコンになる', () => {
    expect(componentSections(TOC).map(({ text }) => text)).toEqual(['基本']);
    const previews = new Map([['components/buttons', { html: '<b>drawn</b>', zoom: 0.5 }]]);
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
