/** ページの HTML と、設定から作る値（src/build/document.ts、src/build/values.ts、src/view/places.ts） */
import { describe, expect, test } from 'bun:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { documentOf } from '../src/build/document';
import { iconOf, siteOf } from '../src/build/values';
import { filesFor, pathIn, serveFrom } from '../src/files';
import { sitemapOf } from '../src/sitemap';
import { homeOf, sourcePath, type Page } from '../src/view/page';
import { placesOf } from '../src/view/places';
import { BASE, example, PAGE } from './example';

describe('1 枚の HTML', () => {
  const docs = example();
  const assets = {
    script: 'a.js',
    styles: ['a.css'],
    font: undefined,
    images: {},
    icon: undefined,
  };

  test('開発中の版は検索エンジンに出さず、直下は出す', () => {
    const draft = documentOf(docs, PAGE, '', assets);
    expect(draft).toContain('content="noindex"');
    const released = documentOf(docs, { ...PAGE, base: '/tools/' }, '', assets);
    expect(released).not.toContain('noindex');
    expect(released).toContain(`rel="canonical" href="${docs.url}ja/forms"`);
    expect(released).toContain('<html lang="ja"');
  });

  test('題名の文字で、HTML もスクリプトも終わらない', () => {
    const html = documentOf(docs, { ...PAGE, title: '</script><b>' }, '', assets);
    expect(html).toContain('<title>&lt;/script&gt;&lt;b&gt; | Example</title>');
    expect(html).not.toContain('</script><b>');
  });

  test('共有の絵は、どこからでも開けるアドレスで、大きく出す', () => {
    const small = documentOf(docs, PAGE, '', assets);
    expect(small).toContain('name="twitter:card" content="summary"');
    expect(small).not.toContain('og:image');
    const images = { en: 'https://example.org/a.png', ja: 'assets/b.png' };
    const large = documentOf(docs, PAGE, '', { ...assets, images });
    expect(large).toContain('name="twitter:card" content="summary_large_image"');
    expect(large).toContain(`property="og:image" content="${docs.url}main/assets/b.png"`);
    const { code: _, ...original } = PAGE;
    expect(documentOf(docs, original, '', { ...assets, images })).toContain(
      'property="og:image" content="https://example.org/a.png"',
    );
  });

  test('絵を head に書いたサイトでも大きく出し、head にあるものは重ねない', () => {
    const picture = '<meta property="og:image" content="https://example.org/own.png">';
    const small = '<meta name="twitter:card" content="summary">';
    const cards = (head: readonly string[]) =>
      documentOf(example({ head }), PAGE, '', { ...assets, images: { ja: 'assets/b.png' } }).match(
        /<meta [^>]*(?:og:image|twitter:card)[^>]*>/gu,
      );
    expect(cards([picture])).toEqual([
      '<meta name="twitter:card" content="summary_large_image">',
      picture,
    ]);
    expect(cards([picture, small])).toEqual([picture, small]);
  });

  test('無いページは、サイトの場所を body に書く', () => {
    const html = documentOf(docs, { base: BASE, title: '404' }, '', assets);
    expect(html).toContain(`<body data-not-found="${BASE}">`);
    expect(html).toContain('noindex');
    expect(html).not.toContain('canonical');
  });

  test('設定のテーマ、CSS、head が、決まった順に入る', () => {
    const own = example({
      theme: { bg: { light: '#edf0f5', dark: '#12151c' } },
      head: ({ base, language }) => [`<link rel="stylesheet" href="${base}${language}.css">`],
    });
    const html = documentOf(own, PAGE, '', { ...assets, styles: ['a.css', 'b.css'] });
    const places = ['a.css', 'b.css', '--najimu-bg:', `href="${BASE}ja.css"`].map((part) =>
      html.indexOf(part),
    );
    expect(places).toEqual(places.toSorted((a, b) => a - b));
    expect(places).not.toContain(-1);
    expect(html).not.toBe(documentOf(docs, PAGE, '', assets));
  });

  test('明暗のキーは設定のもの。言語が 1 つなら、言語で移るスクリプトは無い', () => {
    const page = { ...PAGE, code: undefined, path: 'forms' };
    expect(documentOf(docs, page, '', assets)).toContain('"example-docs-theme"');
    expect(documentOf(docs, page, '', assets)).toContain('navigator.languages');
    const { en } = { en: { label: 'English', lang: 'en', description: 'Tools.' } };
    expect(documentOf(example({ languages: { en } }), page, '', assets)).not.toContain(
      'navigator.languages',
    );
  });
});

describe('アドレス', () => {
  test('ファイルの名前に .html と index.html を補う', () => {
    expect(filesFor('ja/')).toEqual(['ja/index.html']);
    expect(filesFor('ja/forms')).toEqual(['ja/forms', 'ja/forms.html']);
    expect(pathIn(BASE, new URL('http://x/tools/main/ja/forms?a=1'))).toBe('ja/forms');
    expect(pathIn(BASE, new URL('http://x/other'))).toBeUndefined();
  });

  test('フォルダーは末尾に / を付けた所へ送り、無いものは渡さない', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'najimu-docs-'));
    await Bun.write(join(folder, 'apps/index.html'), 'apps');
    const at = (path: string) => serveFrom(folder, path, new URL(`http://x/${path}?lang=ja`));
    const [moved, found, missing] = await Promise.all([at('apps'), at('apps/'), at('none')]);
    expect(moved?.headers.get('location')).toBe('/apps/?lang=ja');
    expect(await found?.text()).toBe('apps');
    expect(missing).toBeNull();
    await rm(folder, { recursive: true });
  });

  test('フォルダーの外のファイルは渡さない', async () => {
    const top = await mkdtemp(join(tmpdir(), 'najimu-docs-'));
    const folder = join(top, 'docs');
    await Promise.all(
      ['docs/a..b.txt', 'docs/in/index.html', 'docs-other/a.txt', 'a.txt', 'out/index.html'].map(
        (file) => Bun.write(join(top, file), file),
      ),
    );
    const at = async (address: string) => {
      const url = new URL(`http://x/${address}`);
      const found = await serveFrom(folder, pathIn('/', url) ?? '', url);
      return found === null ? null : found.text();
    };
    const outside = ['..%2fa.txt', '..%2Fout', '..%2fout%2f', '..%2fdocs-other%2fa.txt'];
    const deeper = ['in%2f..%2f..%2fa.txt', '%2f..%2fa.txt', `${'..%2f'.repeat(20)}etc%2fhostname`];
    expect(await Promise.all([...outside, ...deeper].map(at))).toEqual(
      Array.from({ length: 7 }, () => null),
    );
    expect(await Promise.all(['a..b.txt', 'in/', 'in%2f..%2fa..b.txt'].map(at))).toEqual([
      'docs/a..b.txt',
      'docs/in/index.html',
      'docs/a..b.txt',
    ]);
    await rm(top, { recursive: true });
  });

  test('sitemap は、3 つの言語の同じページを並べる', () => {
    const xml = sitemapOf(example(), [{ code: 'ja', path: 'ja/forms', updated: '2026-12-29' }]);
    expect(xml).toContain(
      `<loc>https://example.com/tools/ja/forms</loc><lastmod>2026-12-29</lastmod>`,
    );
    expect(xml).toContain(`hreflang="en-GB" href="https://example.com/tools/forms"`);
    expect(xml.match(/hreflang/gu)).toHaveLength(3);
  });

  test('訳のパスから、原文とトップページ', () => {
    expect(sourcePath({ code: 'ja', path: 'ja/components/' })).toBe('components/');
    expect(sourcePath({ path: 'forms' })).toBe('forms');
    expect(homeOf({ base: BASE, code: 'zh' })).toBe(`${BASE}zh/`);
  });

  test('言語ごとの言葉と行き先を、上のバーに出す', async () => {
    const site = await siteOf(
      example({
        nav: [
          { text: { en: 'Guide', ja: 'ガイド' }, link: 'install.md' },
          { text: { en: 'Parts', ja: '部品' }, link: './components/index.md' },
          { text: 'Demo', link: { en: '/demo/', ja: '/demo/?lang=ja' } },
          { text: 'Blog', link: 'https://example.com/blog' },
        ],
      }),
      import.meta.dir,
    );
    const shown = (path: string, own: Partial<Page> = {}) =>
      placesOf(site, { ...PAGE, path, ...own }).map(
        ({ title, href, current }) => `${title} ${href}${current ? ' *' : ''}`,
      );
    expect(shown('ja/forms')).toEqual([
      `ガイド ${BASE}ja/install *`,
      `部品 ${BASE}ja/components/`,
      `Demo ${BASE}demo/?lang=ja`,
      'Blog https://example.com/blog',
    ]);
    expect(shown('ja/components/buttons')[1]).toEndWith(' *');
    expect(shown('ja/', { isFront: true }).join('\n')).not.toContain('*');
    expect(shown('components/', { code: undefined })[1]).toBe(`Parts ${BASE}components/ *`);
    expect(shown('zh/forms', { code: 'zh' })[0]).toBe(`Guide ${BASE}zh/install *`);
  });

  test('行き先の書き間違いは、止まる', async () => {
    const wrong = example({ nav: [{ text: 'a', link: 'install' }] });
    await expect(siteOf(wrong, import.meta.dir)).rejects.toThrow('nav: install must be a page');
  });
});

describe('ロゴとアイコン', () => {
  const root = join(import.meta.dir, 'fixtures/site');
  const logoIn = async (logo: string): Promise<string> => {
    const site = await siteOf(example({ logo }), root);
    return site.logo;
  };

  test('ファイルでも、そのまま書いてもよい。まわりの文字の色になる', async () => {
    expect(await logoIn('./logo.svg')).toStartWith('<svg');
    expect(await logoIn('<svg><path d="M0 0"/></svg>')).toContain('<path');
  });

  test('自分の CSS を持つロゴは、ページに効かないように画像にする', async () => {
    const logo = await logoIn('<svg><style>path{fill:red}</style><path d="M0 0"/></svg>');
    expect(logo).toStartWith('<img src="data:image/svg+xml,');
    expect(logo).not.toContain('<style');
  });

  test('アイコンは、書かなければロゴ。アドレスはそのまま', async () => {
    expect(await iconOf(example({ logo: './logo.svg' }), root)).toStartWith('data:image/svg+xml');
    expect(await iconOf(example({ icon: 'data:,a' }), root)).toBe('data:,a');
    expect(await iconOf(example(), root)).toBeUndefined();
    await expect(iconOf(example({ icon: './a.gif' }), root)).rejects.toThrow(
      'must be an .svg or a .png',
    );
  });
});
