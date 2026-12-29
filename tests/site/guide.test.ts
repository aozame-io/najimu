/** ガイドのページを HTML にする所（site/guide/）。画面の動きは e2e/guide.spec.ts */
import { describe, expect, test } from 'bun:test';
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { h } from 'preact';
import { renderToString } from 'preact-render-to-string';

import { documentOf } from '../../site/guide/document';
import { escapeHtml, textOfHtml } from '../../site/guide/escape';
import { filesFor, pathIn, serveFrom } from '../../site/guide/files';
import { createRender, linkOf, pathOf } from '../../site/guide/markdown';
import { breakable, withCode } from '../../site/guide/phrases';
import { drawPreviews } from '../../site/guide/previews';
import { sitemapOf } from '../../site/guide/sitemap';
import { allTiles, componentSections } from '../../site/guide/tiles';
import { SITE } from '../../site/meta';
import { homeOf, sourcePath } from '../../site/view/page';
import { placesOf } from '../../site/view/places';
import { BASE, PAGE } from './guidePage';

describe('Markdown から HTML', () => {
  const render = createRender({
    base: BASE,
    highlight: (code, language) => `[${language}]${escapeHtml(code)}`,
    described: () => new Map(),
  });
  const htmlOf = (source: string, page = 'forms.md') => render(page, source).html;

  test('題名と、目次に出す見出しを返す', () => {
    const { title, headings } = render(
      'forms.md',
      '# Forms\n\n## Labels\n\n### Hints\n\n#### Deep\n',
    );
    expect(title).toBe('Forms');
    expect(headings).toEqual([
      { id: 'labels', text: 'Labels', level: 2 },
      { id: 'hints', text: 'Hints', level: 3 },
    ]);
  });

  test('見出しの id は {#…} が先で、同じ名前には番号が付く', () => {
    const { headings, html } = render('ja/forms.md', '## 名前 {#labels}\n\n## A `b`\n\n## A `b`\n');
    expect(headings.map(({ id }) => id)).toEqual(['labels', 'a-b', 'a-b-1']);
    expect(headings[0]?.text).toBe('名前');
    expect(html).toContain('<h2 id="labels"');
    expect(html).not.toContain('{#');
  });

  test('見出しはその場所へのリンクになる。中にリンクがあれば、入れ子にしない', () => {
    expect(htmlOf('## Labels')).toContain('<a class="g-self" href="#labels">Labels</a>');
    expect(htmlOf('## [Labels](./x.md)')).not.toContain('g-self');
  });

  test('ほかのサイトへのリンクだけ、別のタブで開く', () => {
    expect(htmlOf('[a](./install.md)')).toContain(`href="${BASE}install"`);
    expect(htmlOf('[a](./install.md)')).not.toContain('_blank');
    expect(htmlOf('[a](https://example.com)')).toContain('target="_blank" rel="noreferrer"');
  });

  test('コードは、ファイル名を付けて、文字を直して出す', () => {
    const html = htmlOf('```tsx file=src/A.tsx\n<a>\n```');
    expect(html).toContain('<div class="g-file">src/A.tsx</div>');
    expect(html).toContain('[tsx]&lt;a&gt;</code>');
  });

  test('表は、列の名前の付いた、横に送れる場所に入る', () => {
    expect(htmlOf('| A | B |\n| - | - |\n| 1 | 2 |')).toContain(
      'role="region" aria-label="A, B" tabindex="0"',
    );
  });

  test('訳の改行は、日本語の途中に空白を作らない。コメントは出さない', () => {
    expect(htmlOf('あいう\nえお', 'ja/forms.md')).toContain('あいうえお');
    expect(htmlOf('a\n\n<!-- translated from: 1 -->')).not.toContain('translated');
  });

  test.each([
    ['index.md', ''],
    ['ja/index.md', 'ja/'],
    ['components/index.md', 'components/'],
    ['forms.md', 'forms'],
  ])('%p のパスは %p', (page, path) => {
    expect(pathOf(page)).toBe(path);
  });

  test.each([
    ['./components/index.md#do', `${BASE}ja/components/#do`],
    ['../install.md', `${BASE}install`],
    ['#here', '#here'],
    ['mailto:a@example.com', 'mailto:a@example.com'],
  ])('ja/forms.md の中の %p は %p へ', (href, to) => {
    expect(linkOf('ja/forms.md', href, BASE)).toBe(to);
  });
});

describe('1 枚の HTML', () => {
  const assets = { script: 'a.js', styles: 'a.css', font: undefined };

  test('開発中の版は検索エンジンに出さず、直下は出す', () => {
    const draft = documentOf(PAGE, '', assets);
    expect(draft).toContain('content="noindex"');
    const released = documentOf({ ...PAGE, base: '/najimu/' }, '', assets);
    expect(released).not.toContain('noindex');
    expect(released).toContain(`rel="canonical" href="${SITE}ja/forms"`);
    expect(released).toContain('<html lang="ja"');
  });

  test('題名の文字で、HTML もスクリプトも終わらない', () => {
    const html = documentOf({ ...PAGE, title: '</script><b>' }, '', assets);
    expect(html).toContain('<title>&lt;/script&gt;&lt;b&gt; | Najimu</title>');
    expect(html).not.toContain('</script><b>');
  });

  test('絵の CSS は、渡したときだけ読む', () => {
    expect(documentOf(PAGE, '', assets)).not.toContain('more.css');
    expect(documentOf(PAGE, '', { ...assets, more: 'more.css' })).toContain(`${BASE}more.css`);
  });

  test('無いページは、サイトの場所を body に書く', () => {
    const html = documentOf({ base: BASE, title: '404' }, '', assets);
    expect(html).toContain(`<body data-not-found="${BASE}">`);
    expect(html).toContain('noindex');
    expect(html).not.toContain('canonical');
  });
});

describe('アドレス', () => {
  test('ファイルの名前に .html と index.html を補う', () => {
    expect(filesFor('ja/')).toEqual(['ja/index.html']);
    expect(filesFor('ja/forms')).toEqual(['ja/forms', 'ja/forms.html']);
    expect(pathIn(BASE, new URL('http://x/najimu/main/ja/forms?a=1'))).toBe('ja/forms');
    expect(pathIn(BASE, new URL('http://x/other'))).toBeUndefined();
  });

  test('フォルダーは末尾に / を付けた所へ送り、無いものは渡さない', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'najimu-guide-'));
    await Bun.write(join(folder, 'apps/index.html'), 'apps');
    const at = (path: string) => serveFrom(folder, path, new URL(`http://x/${path}?lang=ja`));
    const [moved, found, missing] = await Promise.all([at('apps'), at('apps/'), at('none')]);
    expect(moved?.headers.get('location')).toBe('/apps/?lang=ja');
    expect(await found?.text()).toBe('apps');
    expect(missing).toBeNull();
    await rm(folder, { recursive: true });
  });

  test('sitemap は、3 つの言語の同じページを並べる', () => {
    const xml = sitemapOf([{ code: 'ja', path: 'ja/forms', updated: '2026-12-29' }]);
    expect(xml).toContain(`<loc>${SITE}ja/forms</loc><lastmod>2026-12-29</lastmod>`);
    expect(xml).toContain(`hreflang="en" href="${SITE}forms"`);
    expect(xml.match(/hreflang/gu)).toHaveLength(3);
  });

  test('訳のパスから、原文とトップページ', () => {
    expect(sourcePath({ code: 'ja', path: 'ja/components/' })).toBe('components/');
    expect(sourcePath({ path: 'forms' })).toBe('forms');
    expect(homeOf({ base: BASE, code: 'zh' })).toBe(`${BASE}zh/`);
  });

  test.each([
    ['ja/forms', ['ガイド']],
    ['ja/components/', ['部品']],
    ['ja/components/buttons', ['部品']],
    ['ja/icons', ['アイコン']],
  ])('上のバーで、%p にいるときの今の場所は %p', (path, current) => {
    const places = placesOf({ ...PAGE, path });
    expect(places.filter((place) => place.current).map(({ title }) => title)).toEqual(current);
  });
});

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
    expect(componentSections(PAGE.toc, 'ja').map(({ text }) => text)).toEqual(['基本']);
    const previews = new Map([['components/buttons', '<b>drawn</b>']]);
    const html = allTiles({ page: PAGE, previews, toc: PAGE.toc });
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

test('HTML から文字だけを取る', () => {
  expect(textOfHtml('<p>a &lt;b&gt; &#39;c&#39;</p>\n<i>&copy;</i>')).toBe("a <b> 'c' &copy;");
});
