/** ガイドのサイト（site/）が docs/ をどう読み替えるか。サイト全体のビルドは `mise run site:build` */
import { describe, expect, test } from 'bun:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { channelEnv, channels, currentChannel } from '../../site/channels';
import { deadAnchors, joinCjkLines, sidebarFromReadme, siteHref, slugify } from '../../site/docs';
import {
  codePoints,
  linkJapaneseFont,
  pieces,
  unicodeRange,
  writeJapaneseFont,
} from '../../site/japaneseFont';
import { translationOf } from '../../site/locales';
import { FAVICON, LOGO_SVG } from '../../site/logo';
import { FONT_CSS, REST_CSS } from '../../site/meta';
import { isCurrent, stamp } from '../../site/translations';

describe('ロゴ', () => {
  test('README の画像は、サイトで使うものと同じ', async () => {
    expect(await Bun.file(join(import.meta.dir, '../../site/logo.svg')).text()).toBe(
      `${LOGO_SVG}\n`,
    );
  });

  test('favicon は、明るい画面と暗い画面のアクセント色で描く', async () => {
    const base = await Bun.file(
      join(import.meta.dir, '../../packages/theme/src/tokens/base.css'),
    ).text();
    const inks = ['ink-900', 'ink-100'].map(
      (name) => new RegExp(`--najimu-base-${name}: (#\\w+);`, 'u').exec(base)?.[1],
    );
    expect([...decodeURIComponent(FAVICON).matchAll(/#\w{6}/gu)].map(([hex]) => hex)).toEqual(
      inks.map(String),
    );
  });
});

describe('sidebarFromReadme', () => {
  test('見出しごとにリンクを拾い、サイトに載せないページと外のリンクは落とす', () => {
    const readme = [
      '# Docs',
      '[Not listed](./x.md)',
      '## Start',
      '- [Frameworks](./start/index.md): [React](./start/react.md),',
      '  [hono/jsx](./start/hono.md), [site](https://example.com)',
      '## For contributors',
      '- [RELEASE.md](./RELEASE.md)',
    ].join('\n');
    expect(sidebarFromReadme(readme)).toEqual([
      {
        text: 'Start',
        collapsed: false,
        items: [
          { text: 'Frameworks', link: '/start/index.md' },
          { text: 'React', link: '/start/react.md' },
          { text: 'Hono/jsx', link: '/start/hono.md' },
        ],
      },
    ]);
  });

  test('訳の目次は、その言語のページへつなぐ', () => {
    const readme =
      '## はじめに\n- [インストール](./get-started/install.md)\n- [訳の決まり](./README.md)';
    expect(sidebarFromReadme(readme, 'ja')).toEqual([
      {
        text: 'はじめに',
        collapsed: false,
        items: [{ text: 'インストール', link: '/ja/get-started/install.md' }],
      },
    ]);
  });
});

describe('訳のページ', () => {
  test('言語のフォルダのページだけが訳', () => {
    expect(translationOf('ja/api/cli.md')).toEqual({ code: 'ja', source: 'api/cli.md' });
    expect(translationOf('api/cli.md')).toBeUndefined();
    expect(translationOf('faq.md')).toBeUndefined();
  });

  test('印は、原文が変わると合わなくなり、付け直すと入れ替わる', () => {
    const stamped = stamp('# FAQ\n', '# よくある質問\n');
    expect(isCurrent('# FAQ\n', stamped)).toBe(true);
    expect(isCurrent('# FAQ!\n', stamped)).toBe(false);
    expect(isCurrent('# FAQ\n', '# よくある質問\n')).toBe(false);
    const again = stamp('# FAQ!\n', stamped);
    expect(isCurrent('# FAQ!\n', again)).toBe(true);
    expect(again.match(/translated from/gu)).toHaveLength(1);
  });

  test.each([
    ['日本語の', '続き', '日本語の続き'],
    ['文が終わる。', 'CSF', '文が終わる。CSF'],
    ['日本語の', 'args', '日本語の\nargs'],
    ['two', 'words', 'two\nwords'],
  ])('折り返しは、日本語・中国語の字のあいだと全角の約物の隣だけ消す: %s / %s', (a, b, joined) => {
    const tokens = [
      { type: 'text', content: a },
      { type: 'strong_close', content: '' },
      { type: 'softbreak', content: '' },
      { type: 'text', content: b },
    ];
    joinCjkLines(tokens);
    expect(
      tokens.map(({ type, content }) => (type === 'softbreak' ? '\n' : content)).join(''),
    ).toBe(joined);
  });
});

describe('siteHref', () => {
  test.each([
    ['faq.md', './api/cli.md#flags'],
    ['faq.md', '#install'],
    ['faq.md', 'https://bun.sh'],
    ['faq.md', '/api/'],
  ])('サイトの中と外のサイトへのリンクは触らない: %s → %s', (page, href) => {
    expect(siteHref(page, href)).toBeUndefined();
  });

  test.each([
    [
      'faq.md',
      '../README.md#speed',
      'https://github.com/aozame-io/najimu/blob/main/README.md#speed',
    ],
    [
      'get-started/frameworks/nuxt.md',
      '../../../examples/nuxt',
      'https://github.com/aozame-io/najimu/blob/main/examples/nuxt',
    ],
    ['faq.md', './RELEASE.md', 'https://github.com/aozame-io/najimu/blob/main/docs/RELEASE.md'],
    [
      'examples.md',
      'https://aozame-io.github.io/najimu/catalog/?path=/docs/a',
      '/catalog/?path=/docs/a',
    ],
    ['ja/samples.md', 'https://aozame-io.github.io/najimu/apps/?lang=ja', '/apps/?lang=ja'],
  ])('%s の %s は %s へ', (page, href, to) => {
    expect(siteHref(page, href)).toBe(to);
  });
});

describe('見出しへのリンク', () => {
  test.each([
    ["Your project's Nuxt", 'your-projects-nuxt'],
    ['next.config', 'nextconfig'],
    ['Bundler plugins (bunfig.toml)', 'bundler-plugins-bunfigtoml'],
    ['Vue, Svelte and MDX: the compile cache', 'vue-svelte-and-mdx-the-compile-cache'],
    ['A & B', 'a--b'],
  ])('id は GitHub と同じ: %s → %s', (heading, id) => {
    expect(slugify(heading)).toBe(id);
  });

  test('行き先の見出しが無いリンクだけを挙げる', () => {
    const pages = new Map([
      [
        'faq.html',
        '<h2 id="a"><a href="#a"></a><a href="./api/cli#b"></a><a href="/najimu/api/#c"></a><a href="./api/cli.html#x"></a><a href="https://bun.sh/#y"></a>',
      ],
      ['api/cli.html', '<h2 id="b"><a href="../faq#z"></a>'],
      ['api/index.html', '<h2 id="c">'],
    ]);
    expect(deadAnchors(pages, '/najimu/')).toEqual([
      'faq.html の ./api/cli.html#x の行き先が無い',
      'api/cli.html の ../faq#z の行き先が無い',
    ]);
  });

  test('チャンネルのビルドでは、そのチャンネルの base から探す', () => {
    const pages = new Map([
      ['faq.html', '<a href="/najimu/main/api/cli#b"></a><a href="/najimu/main/api/cli#c"></a>'],
      ['api/cli.html', '<h2 id="b">'],
    ]);
    expect(deadAnchors(pages, '/najimu/main/')).toEqual([
      'faq.html の /najimu/main/api/cli#c の行き先が無い',
    ]);
  });
});

describe('channels', () => {
  const paths = (versions: string[]) =>
    channels(versions).map(({ path, version }) => `/${path} ${version ?? 'main'}`);

  test('版が無いあいだは、直下の main だけ', () => {
    expect(paths([])).toEqual(['/ main']);
  });

  test('正式版が出るまでは、一番新しいプレリリースが直下に出る', () => {
    expect(paths(['0.1.0-alpha.9', '0.1.0-alpha.10', '0.1.0-beta.0'])).toEqual([
      '/ 0.1.0-beta.0',
      '/alpha/ 0.1.0-alpha.10',
      '/beta/ 0.1.0-beta.0',
      '/main/ main',
    ]);
  });

  test('正式版が出たら直下は正式版だけを追い、それより古いプレリリースは消える', () => {
    expect(paths(['0.1.0-alpha.2', '0.1.0-rc.0', '0.1.0', '0.2.0-alpha.0', 'x.y'])).toEqual([
      '/ 0.1.0',
      '/alpha/ 0.2.0-alpha.0',
      '/main/ main',
    ]);
  });

  test('正式版より新しいプレリリースが出ていれば、直下は正式版、チャンネルはプレリリース', () => {
    expect(paths(['0.0.2', '0.1.0-alpha.3', '0.0.3'])).toEqual([
      '/ 0.0.3',
      '/alpha/ 0.1.0-alpha.3',
      '/main/ main',
    ]);
  });
});

describe('currentChannel', () => {
  const at = (versions: string[], path: string) => {
    const all = channels(versions);
    const channel = all.find((c) => c.path === path);
    if (channel === undefined) throw new Error(`no channel: ${path}`);
    return currentChannel(channelEnv(channel, all));
  };

  test('正式版には断り書きが無く、切り替えに全チャンネルが並ぶ', () => {
    const root = at(['0.1.0', '0.2.0-alpha.0'], '');
    expect(root).toMatchObject({ path: '', label: 'v0.1.0', notice: undefined });
    expect(root.menu.map(({ text, link }) => [text, link])).toEqual([
      ['v0.1.0', 'https://aozame-io.github.io/najimu/'],
      ['v0.2.0-alpha.0', 'https://aozame-io.github.io/najimu/alpha/'],
      ['main (unreleased)', 'https://aozame-io.github.io/najimu/main/'],
    ]);
  });

  test('プレリリースは入れ方を、main は出した版への行き先を断る', () => {
    expect(at(['0.1.0-alpha.2'], '').notice).toEqual({
      kind: 'prerelease',
      version: '0.1.0-alpha.2',
      tag: 'alpha',
    });
    // 直下と同じ版の /alpha/ は、切り替えに並べない
    expect(at(['0.1.0-alpha.2'], '').menu).toHaveLength(2);
    expect(at(['0.1.0'], 'main/').notice).toEqual({
      kind: 'unreleased',
      released: 'https://aozame-io.github.io/najimu/',
    });
    expect(at([], '').notice).toEqual({ kind: 'unreleased' });
  });

  test('環境変数が無い手元のビルドは、断り書きの無い直下', () => {
    expect(currentChannel({})).toMatchObject({
      path: '',
      label: 'main',
      menu: [],
      notice: undefined,
    });
  });
});

describe('日本語の書体（site/japaneseFont.ts）', () => {
  test('unicode-range を字に開いて、同じ範囲に戻せる', () => {
    expect(codePoints('U+3042-3044, U+4e00')).toEqual([0x30_42, 0x30_43, 0x30_44, 0x4e_00]);
    expect(unicodeRange([0x30_42, 0x30_43, 0x30_44, 0x4e_00])).toBe('U+3042-3044,U+4e00');
  });

  test('サイトに出てくる字も、出てこない字も、どちらかの CSS が受け持つ', async () => {
    const root = await mkdtemp(join(tmpdir(), 'najimu-font-'));
    await Bun.write(join(root, 'docs/ja/page.md'), '# 日本語\n');
    const dist = join(root, 'dist');
    await writeJapaneseFont(root, dist);
    const covered = async (file: string): Promise<Set<number>> =>
      new Set(pieces(await Bun.file(join(dist, file)).text()).flatMap((p) => codePoints(p.range)));
    const used = await covered(FONT_CSS);
    const rest = await covered(REST_CSS);
    expect([...used].map((c) => String.fromCodePoint(c)).toSorted()).toEqual(['日', '本', '語']);
    // カタログの入力欄に打たれるかもしれない字
    ['あ', 'ア', '鬱', '髙', '鰯'].forEach((char) => {
      expect(rest.has(char.codePointAt(0) ?? 0)).toBeTrue();
    });
    expect(used.isDisjointFrom(rest)).toBeTrue();
    const files = pieces(await Bun.file(join(dist, REST_CSS)).text()).map((p) => p.file);
    const there = await Promise.all(
      files.map((file) => Bun.file(join(dist, 'fonts', file.replaceAll('"', ''))).exists()),
    );
    expect(there).toEqual(files.map(() => true));
    await rm(root, { recursive: true });
  });

  test('カタログの 2 つのページは、両方の CSS を読む', async () => {
    const catalog = await mkdtemp(join(tmpdir(), 'najimu-font-'));
    const pages = ['index.html', 'iframe.html'].map((page) => Bun.file(join(catalog, page)));
    await Promise.all(pages.map((page) => page.write('<head></head>')));
    await linkJapaneseFont(catalog, '/najimu/');
    const link = (file: string): string => `<link rel="stylesheet" href="/najimu/${file}">\n`;
    const html = `<head>${link(FONT_CSS)}${link(REST_CSS)}</head>`;
    expect(await Promise.all(pages.map((page) => page.text()))).toEqual([html, html]);
    await rm(catalog, { recursive: true });
  });
});
