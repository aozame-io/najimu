/** 組み立ての全体。1 つのサイトに 2 つのガイドを置く形と、ページのそばの絵 */
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';

import { buildDocs } from '../src/build/build';
import { deadMarkdown } from '../src/build/fronts';
import { currentChannel } from '../src/channels';
import type { DocsConfig } from '../src/config';
import { searchIn, type Entry } from '../src/search';
import { example } from './example';

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);
const FILES: Readonly<Record<string, string | Buffer>> = {
  'docs/index.md': '---\nhero:\n  text: Two tools\n---\n',
  'docs/images/a b.png': PNG,
  'docs/images/dark.png': PNG,
  'docs/images/unused.png': PNG,
  'docs/web/README.md': '# Web\n\n## Start\n\n- [Install](./install.md)\n- [API](./api/index.md)\n',
  'docs/web/index.md': '---\nhero:\n  text: For the web\n---\n',
  'docs/web/install.md':
    '# Install\n\n![One](../images/a%20b.png)\n\n<picture><source srcset="../images/dark.png"><img src="https://example.com/x.png" alt=""></picture>\n\nSee [the window](../window/install.md), [its top](../web/index.md) and [another](../window/index.md).\n\n```toml\na = 1\n```\n',
  'docs/web/api/index.md': '# API\n\nOptions.\n',
  'docs/window/README.md': '# Window\n\n## Begin\n\n- [Install](./install.md)\n',
  'docs/window/index.md': '# Window\n',
  'docs/window/install.md': '# Install\n\nIn a window.\n',
  'docs/ja/web/README.md':
    '# Web\n\n## はじめに\n\n- [入れる](./install.md)\n- [API](./api/index.md)\n',
  'docs/ja/web/install.md': '# 入れる\n',
};
const NAV = [
  { text: 'Guide', link: 'web/install.md' },
  { text: 'API', link: 'web/api/index.md' },
];
const CONFIG: Partial<DocsConfig> = {
  repository: 'https://github.com/example/tools',
  package: '@example/all',
  exclude: [],
  folders: [],
  languages: {
    en: { label: 'English', lang: 'en', description: 'Tools.' },
    ja: { label: '日本語', lang: 'ja', description: '道具。' },
  },
  nav: [{ text: 'Web', link: 'web/index.md' }],
  guides: {
    web: {
      name: '@example/web',
      description: { en: 'For the web.', ja: 'Web 用。' },
      package: '@example/web',
      version: '1.2.0',
      nav: NAV,
    },
    window: { name: '@example/window', description: 'For a window.' },
  },
};

let root: string;
const read = (file: string): Promise<string> => Bun.file(join(root, 'dist', file)).text();
const build = (config: Partial<DocsConfig> = CONFIG) => buildDocs(example(config), { root });

beforeAll(async () => {
  root = await mkdtemp(join(import.meta.dir, 'site-'));
  await Promise.all(Object.entries(FILES).map(([file, text]) => Bun.write(join(root, file), text)));
  await build();
}, 60_000);
afterAll(() => rm(root, { recursive: true, force: true }));

describe('1 つのサイトに 2 つのガイド', () => {
  test('ガイドの中では、名前、題名、説明、上のバー、npm のリンクがそのガイドのものになる', async () => {
    const html = await read('web/install.html');
    expect(html).toContain('<title>Install | @example/web</title>');
    expect(html).toContain('<meta name="description" content="For the web.">');
    expect(html).toContain('href="/tools/web/api/"');
    expect(html).toContain('https://www.npmjs.com/package/@example/web"');
    expect(html).toMatch(/<a class="g-home" href="\/tools\/web\/">/u);
    expect(await read('ja/web/install.html')).toContain('content="Web 用。"');
  });

  test('書かなかったところは、サイトのものになる', async () => {
    const html = await read('window/install.html');
    expect(html).toContain('<title>Install | @example/window</title>');
    expect(html).toContain('https://www.npmjs.com/package/@example/all"');
    expect(html).toContain('href="/tools/web/"');
  });

  test('目次は、開いているガイドのものだけ。外のページでは、ガイドごとにまとまる', async () => {
    const tocOf = async (file: string): Promise<string[]> => {
      const [, json = ''] = /id="page">(?<json>.*?)<\/script>/u.exec(await read(file)) ?? [];
      const { toc } = JSON.parse(json) as { toc: { text: string; items: { path: string }[] }[] };
      return toc.map(({ text, items }) => `${text}: ${items.map(({ path }) => path).join(' ')}`);
    };
    expect(await tocOf('web/install.html')).toEqual(['Start: web/install web/api/']);
    expect(await tocOf('ja/web/install.html')).toEqual(['はじめに: ja/web/install ja/web/api/']);
    // 訳した目次がまだ無ければ、原文の目次
    expect(await tocOf('ja/window/install.html')).toEqual(['Begin: ja/window/install']);
    expect(await tocOf('index.html')).toEqual([
      '@example/web: web/install web/api/',
      '@example/window: window/install',
    ]);
  });

  test('llms.txt はガイドごとにあり、入口のものがそこへ送る', async () => {
    expect(await read('llms.txt')).toContain(
      '- [@example/web](https://example.com/tools/web/llms.txt): For the web.',
    );
    expect(await read('ja/llms.txt')).toContain(
      'https://example.com/tools/ja/web/llms.txt): Web 用。',
    );
    const own = await read('web/llms.txt');
    expect(own).toStartWith('# @example/web\n\n> For the web.\n');
    expect(own).toContain('- [Install](https://example.com/tools/web/install.md)');
    expect(own).not.toContain('window');
    expect(await read('web/install.md')).toContain('guide: "@example/web"\nexample: 1.2.0');
    expect(await read('window/install.md')).not.toContain('example:');
  });

  test('Markdown の中では、絵で描くトップは画面のアドレスへ、ほかは Markdown へつなぐ', async () => {
    const text = await read('web/install.md');
    expect(text).toContain('[its top](https://example.com/tools/web/)');
    expect(text).toContain('[another](https://example.com/tools/window/index.md)');
    expect(await Bun.file(join(root, 'dist/window/index.md')).exists()).toBe(true);
    expect(await Bun.file(join(root, 'dist/web/index.md')).exists()).toBe(false);
  });

  test('コピーのメニューから、開いているガイドの llms.txt を開ける', async () => {
    expect(await read('web/install.html')).toContain('href="/tools/web/llms.txt"');
    expect(await read('ja/window/install.html')).toContain('href="/tools/ja/window/llms.txt"');
  });

  test('検索は、開いているガイドのページを先に出す', async () => {
    const { withWords: search } = searchIn(JSON.parse(await read('search/en.json')) as Entry[]);
    expect(search('install', 'web/')[0]?.id).toBe('web/install');
    expect(search('install', 'window/')[0]?.id).toBe('window/install');
    expect(search('install', 'window/')).toHaveLength(search('install').length);
  });

  test('検索の別名は、どの言語でも同じ見出しに付く。無い見出しを書くと止まる', async () => {
    const synonyms = { 'web/install': ['setup', 'セットアップ'] };
    await build({ ...CONFIG, search: { synonyms } });
    const found = await Promise.all(
      ['en', 'ja'].map(async (code) =>
        searchIn(JSON.parse(await read(`search/${code}.json`)) as Entry[]).withWords('setup'),
      ),
    );
    expect(found.map(([first]) => first?.id)).toEqual(['web/install', 'ja/web/install']);
    await expect(
      build({ ...CONFIG, search: { synonyms: { 'web/install#gone': ['x'] } } }),
    ).rejects.toThrow('search.synonyms: there is no page or heading web/install#gone');
    // 止まったビルドはフォルダを空にしている
    await build();
  });

  test('ガイドの目次に無いページは、どの目次に足すかを言う', async () => {
    await Bun.write(join(root, 'docs/web/lost.md'), '# Lost\n');
    await expect(build()).rejects.toThrow('docs/web/lost.md is not in docs/web/README.md');
    await rm(join(root, 'docs/web/lost.md'));
  });

  test('同じ名前の言語とガイドは、設定で止まる', () => {
    expect(() => example({ ...CONFIG, guides: { ja: { name: 'a', description: 'b' } } })).toThrow(
      'ja is there twice',
    );
  });
});

describe('ページのそばの絵', () => {
  test('使っているものだけを写し、どのアドレスからも開ける形にする', async () => {
    const images = await readdir(join(root, 'dist/images'));
    expect(images.toSorted()).toEqual(['a b.png', 'dark.png']);
    const html = await read('web/install.html');
    expect(html).toContain('src="/tools/images/a%20b.png"');
    expect(html).toContain('srcset="/tools/images/dark.png"');
    expect(html).toContain('src="https://example.com/x.png"');
  });

  test('無い絵は、ページとファイルの名前を言って止まる。直せば、続けて作れる', async () => {
    const page = join(root, 'docs/web/api/index.md');
    await Bun.write(page, '# API\n\n![](../../images/none.png)\n');
    await expect(build()).rejects.toThrow('web/api/index.html: there is no docs/images/none.png');
    await Bun.write(page, FILES['docs/web/api/index.md'] ?? '');
    const { pages } = await build();
    expect(pages.size).toBe(12);
  }, 60_000);
});

test('Markdown だけにあるリンク切れも見つける。コードの中は見ない', () => {
  const home = 'https://example.com/tools/';
  const code = `\`\`\`md\n[a](${home}none.md)\n\`\`\`\n`;
  const texts = new Map([
    ['a.md', `[b](${home}b.md#x) [c](${home}c.md) [d](https://x.com/c.md)\n\n${code}`],
    ['b.md', ''],
  ]);
  expect(deadMarkdown(texts, home)).toEqual([{ page: 'a.md', href: `${home}c.md` }]);
});
test('共有の絵を写して知らせ、プレリリースの入れ方は設定のもの', async () => {
  await Bun.write(join(root, 'site/card.png'), PNG);
  const channel = currentChannel(
    { url: 'https://example.com/tools/' },
    { SITE_PATH: 'alpha/', SITE_VERSION: '1.0.0-alpha.1' },
  );
  const own = { ...CONFIG, image: './site/card.png', install: 'bun add -d {package}@{tag}' };
  const { pages } = await buildDocs(example(own), { root, channel });
  const html = pages.get('ja/web/install.html') ?? '';
  expect(html).toContain('<code>bun add -d @example/web@alpha</code>');
  const image = /og:image" content="https:\/\/example\.com\/tools\/alpha\/(?<path>[^"]+)"/u.exec(
    html,
  );
  expect(await Bun.file(join(root, 'dist', image?.groups?.['path'] ?? '')).exists()).toBe(true);
  await expect(build({ ...CONFIG, image: './logo.svg' })).rejects.toThrow('must be a .png');
  await expect(build({ ...CONFIG, image: './none.png' })).rejects.toThrow('there is no ./none.png');
  await build();
}, 60_000);

test('コードの言語は、書いてあるものを探して使う', async () => {
  expect(await read('web/install.html')).toContain('<span class="c-number">1</span>');
});
