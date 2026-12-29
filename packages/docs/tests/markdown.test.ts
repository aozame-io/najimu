/** Markdown の 1 ページを HTML にする所（src/build/markdown.ts、src/build/boxes.ts） */
import { describe, expect, test } from 'bun:test';

import { createRender, linkOf } from '../src/build/markdown';
import { escapeHtml, textOfHtml } from '../src/html';
import { pathOf } from '../src/paths';
import { BASE, example } from './example';

describe('Markdown から HTML', () => {
  const docs = example({ blocks: { Gallery: './gallery.tsx', Version: () => '1' } });
  const render = createRender(docs, {
    base: BASE,
    highlight: (code, language) => `[${language}]${escapeHtml(code)}`,
  });
  const htmlOf = (source: string, page = 'forms.md') =>
    render(page, source, page.startsWith('ja/') ? 'ja' : undefined).html;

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

  test('GitHub の注意書きも箱になる。題はページの言語で付く', () => {
    const html = htmlOf('> [!WARNING]\n> Before **you** start\n>\n> - a\n\nb');
    expect(html).toContain(
      '<div class="g-box is-warning" role="note"><p class="g-box-title">Warning</p>\n<p>Before <strong>you</strong> start</p>',
    );
    expect(html).toEndWith('</div>\n<p>b</p>\n');
    expect(html).not.toContain('blockquote');
    expect(htmlOf('> [!IMPORTANT]\n> a', 'ja/forms.md')).toContain(
      'is-info" role="note"><p class="g-box-title">重要<',
    );
    expect(htmlOf('> [!note]\n>\n> a')).toContain('Info</p>\n<p>a</p>\n</div>');
    expect(htmlOf('> [!TIP]\n> a\n\n> b')).toMatch(/<\/div>\n<blockquote[^>]*>\n<p>b<\/p>/u);
  });

  test.each(['> [!OTHER]\n> a', '> see [!NOTE]\n> a', '> [!NOTE] a', '- > [!NOTE]\n  > a', '> a'])(
    'ふつうの引用はそのまま: %j',
    (quote) => {
      expect(htmlOf(quote)).toContain('<blockquote');
      expect(htmlOf(quote)).not.toContain('g-box');
    },
  );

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
    expect(linkOf(docs, 'ja/forms.md', href, BASE)).toBe(to);
  });

  test('囲みは、題名を付けても付けなくてもよく、中に囲みもコードも入る', () => {
    const html = htmlOf(
      ':::: warning 先に **読む**\n\n::: details\n```sh\n:::\n```\n:::\n\n- a\n::::\n\nb',
      'ja/forms.md',
    );
    expect(html).toContain('<div class="g-box is-warning" role="note">');
    expect(html).toContain('<strong>読む</strong></p>');
    expect(html).toContain('<summary>くわしく</summary>');
    expect(html).toContain('<ul');
    expect(html.indexOf('</details>')).toBeLessThan(html.indexOf('<ul'));
    expect(html.trimEnd()).toEndWith('<p>b</p>');
  });

  test('閉じていない囲みは、ビルドで分かる', () => {
    expect(() => htmlOf('::: info\nabc')).toThrow('has no ::: at its end');
  });

  test('1 行に書いた部品は、場所と渡す値になる。文の中とコードの中のものは、そのまま', () => {
    const { html, blocks } = render(
      'forms.md',
      'a\n\n<Gallery group="for ms" />\n<Version />\n\n`<Gallery />`\n',
    );
    expect(blocks).toEqual([
      { hole: '<!--block-0-->', name: 'Gallery', props: { group: 'for ms' } },
      { hole: '<!--block-1-->', name: 'Version', props: {} },
    ]);
    expect(html).toContain('<!--block-0-->\n<!--block-1-->');
    expect(html).toContain('&lt;Gallery /&gt;');
  });

  test('設定に無い部品は、ファイルの名前を付けて落とす', () => {
    expect(() => htmlOf('<Galery />')).toThrow('docs/forms.md: <Galery /> is not in blocks');
  });
});

test('HTML から文字だけを取る', () => {
  expect(textOfHtml('<p>a &lt;b&gt; &#39;c&#39;</p>\n<i>&copy;</i>')).toBe("a <b> 'c' &copy;");
});
