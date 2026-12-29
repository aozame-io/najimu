/** プロジェクトごとの設定（src/config.ts）と、それで変わるもの */
import { describe, expect, test } from 'bun:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { channelEnv, channels, currentChannel } from '../src/channels';
import type { DocsConfig } from '../src/config';
import { createHighlight } from '../src/highlight';
import { llmsText, pageMarkdown } from '../src/llms';
import { deadLinks, originalPages, readSidebar, siteHref, translationOf } from '../src/pages';
import { sitemapOf } from '../src/sitemap';
import { themeCss } from '../src/theme';
import { example } from './example';

describe('設定', () => {
  test('書かなかったものが埋まる', () => {
    const docs = example();
    expect(docs.base).toBe('/tools/');
    expect(docs.folder).toBe('docs');
    expect(docs.original.label).toBe('English');
    expect(Object.keys(docs.translations)).toEqual(['ja', 'zh']);
    expect(docs.isExcluded('ja/README.md')).toBeTrue();
    expect(docs.isExcluded('install.md')).toBeFalse();
  });

  test('同じドメインの 2 つのサイトで、覚えておく名前が混ざらない', () => {
    const [a, b] = [example({ name: '@okeru/pwa' }), example({ name: 'Soroe' })];
    expect(a.storage).toEqual({
      language: 'okeru-pwa-docs-language',
      theme: 'okeru-pwa-docs-theme',
      layout: 'okeru-pwa-docs-layout',
    });
    expect(b.storage.theme).toBe('soroe-docs-theme');
    expect(example({ storage: { theme: 'kept' } }).storage).toEqual({
      language: 'example-docs-language',
      theme: 'kept',
      layout: 'example-docs-layout',
    });
  });

  const language = { label: 'a', lang: 'a', description: 'a' };
  test.each<[string, Partial<DocsConfig>]>([
    ['url must be a whole address', { url: '/tools/' }],
    ['url must be a whole address', { url: 'data:text/html,x/' }],
    ['url must end with /', { url: 'https://example.com/tools' }],
    ['url takes no ?', { url: 'https://example.com/?a=1/' }],
    ['repository must start with https://', { repository: 'git@github.com:example/tools' }],
    ['languages needs at least one', { languages: {} }],
    ['cannot be the name of a folder', { languages: { en: language, '../ja': language } }],
    ['cannot be the name of a folder', { folders: ['a/b'] }],
    ['ja is there twice', { folders: ['ja'] }],
    ['install needs {tag}', { install: 'bun add --dev {package}' }],
    ['name needs a letter', { name: '--' }],
  ])('間違いは、作り始める前に止まる: %s', (message, own) => {
    expect(() => example(own)).toThrow(message);
  });
});

describe('テーマ', () => {
  test('明るい画面と暗い画面で別の色を渡せて、部品の変数になる', () => {
    const css = themeCss(
      example({
        theme: { accent: { light: '#4a4ac4', dark: '#a9a9f5' }, radius: 6, fontSize: 16 },
      }),
    );
    expect(css).toStartWith(':root[data-najimu-theme]{');
    expect(css).toContain('--najimu-accent:light-dark(#4a4ac4, #a9a9f5)');
    expect(css).toContain('--najimu-radius-m:9px');
    expect(css).toContain('--najimu-text-m:16px');
    // アクセントの色に合わせて、上に載る字の色も変わる
    expect(css).toContain('--najimu-on-accent:');
  });

  test('書かなければ何も足さない', () => {
    expect(themeCss(example())).toBe('');
    expect(themeCss(example({ theme: {} }))).toBe('');
  });

  test.each(['red;}body{display:none', '</style><script>'])(
    'CSS から抜ける値は止まる: %s',
    (bg) => {
      expect(() => themeCss(example({ theme: { bg } }))).toThrow('wrong value');
    },
  );
});

describe('ページとリンク', () => {
  test('載せないページと、docs の外のファイルは、そのプロジェクトのリポジトリへ', () => {
    const docs = example({ docs: './guide/', exclude: ['notes/**'] });
    expect(siteHref(docs, 'a.md', '../README.md#top')).toBe(
      'https://github.com/example/tools/blob/main/README.md#top',
    );
    expect(siteHref(docs, 'a.md', './notes/x.md')).toBe(
      'https://github.com/example/tools/blob/main/guide/notes/x.md',
    );
    expect(siteHref(docs, 'a.md', './b.md')).toBeUndefined();
  });

  test('resolveLink の答えが先で、答えが無ければふつうに決まる', () => {
    const docs = example({
      resolveLink: (page, href) => (href === 'demo:' ? `/demo/?from=${page}` : undefined),
    });
    expect(siteHref(docs, 'ja/a.md', 'demo:')).toBe('/demo/?from=ja/a.md');
    expect(siteHref(docs, 'ja/a.md', 'https://bun.sh')).toBeUndefined();
  });

  test('folders の中は、別に作るものなので見ない', () => {
    const pages = new Map([
      ['a.html', '<a href="/tools/demo/x"></a><a href="/tools/other/x"></a>'],
    ]);
    expect(deadLinks(example({ folders: ['demo'] }), pages, '/tools/')).toEqual([
      { page: 'a.html', href: '/tools/other/x' },
    ]);
  });

  test('フォルダーから、載せるページと、言語ごとの目次を読む', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'najimu-docs-'));
    const files = {
      'README.md': '# Docs\n## Start\n- [install](./install.md)\n- [notes](./notes/x.md)\n',
      'ja/README.md': '## はじめに\n- [入れ方](./install.md)\n',
      'install.md': '# Install\n',
      'index.md': '# Home\n',
      'notes/x.md': '# X\n',
      'ja/install.md': '# 入れ方\n',
    };
    await Promise.all(
      Object.entries(files).map(([file, text]) => Bun.write(join(folder, file), text)),
    );
    const docs = example({ exclude: ['notes/**'] });
    expect(await originalPages(docs, folder)).toEqual(['index.md', 'install.md']);
    expect(await readSidebar(docs, folder)).toEqual([
      { text: 'Start', collapsed: false, items: [{ text: 'Install', link: '/install.md' }] },
    ]);
    const [translated] = await readSidebar(docs, folder, 'ja');
    expect(translated?.items).toEqual([{ text: '入れ方', link: '/ja/install.md' }]);
    await rm(folder, { recursive: true });
  });

  test('名前が Object のものと同じフォルダーは、言語ではない', () => {
    expect(translationOf(example(), 'constructor/a.md')).toBeUndefined();
  });
});

describe('プロジェクトの名前とアドレスで出る', () => {
  const docs = example();

  test('版の切り替えと断り書き', () => {
    const all = channels(['1.0.0', '1.1.0-beta.2']);
    const beta = all.find(({ path }) => path === 'beta/');
    if (beta === undefined) throw new Error('no beta');
    const { menu, notice } = currentChannel(docs, channelEnv(docs, beta, all));
    expect(menu.map(({ link }) => link)).toEqual([
      'https://example.com/tools/',
      'https://example.com/tools/beta/',
      'https://example.com/tools/main/',
    ]);
    expect(notice).toEqual({ kind: 'prerelease', version: '1.1.0-beta.2', tag: 'beta' });
  });

  test('llms.txt と、ページの Markdown と、sitemap', () => {
    expect(llmsText(docs, docs.url, docs.original.description, [])).toStartWith(
      '# Example\n\n> Tools.\n',
    );
    const text = pageMarkdown(docs, {
      file: 'a.md',
      title: 'A',
      markdown: '# A\n\n@mark\n\n```md\n@mark\n```\n',
      home: docs.url,
      url: `${docs.url}a`,
      version: '1.0.0',
      expand: (prose) => prose.replaceAll('@mark', '[b](./b.md)'),
    });
    expect(text).toContain('\nexample: 1.0.0\n');
    // 印はコードの外だけで変わり、足したリンクも絶対 URL になる
    expect(text).toContain('[b](https://example.com/tools/b.md)\n\n```md\n@mark\n```');
    expect(sitemapOf(docs, [{ code: 'ja', path: 'ja/a' }])).toContain(
      'hreflang="en-GB" href="https://example.com/tools/a"',
    );
  });
});

test('コードの言語を足せる', async () => {
  const highlight = await createHighlight(['python']);
  expect(highlight('def a(): pass', 'python')).toContain('<span class="c-keyword">def</span>');
  const plain = await createHighlight();
  expect(() => plain('x', 'python')).toThrow();
});
