/**
 * npm に出す形を、このリポジトリの外のアプリに入れて使う。アプリ（fixtures/site）は Najimu と違うプロジェクトで、
 * 設定 1 ファイルと Markdown からガイドを作る。
 */
import { beforeAll, describe, expect, test } from 'bun:test';
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';

import { stamp } from '../src/translations';
import { app, openPreview, read, run, setupApp } from './app';

setupApp();

test('設定と部品の型が合い、間違いは型で分かる', async () => {
  const check = () => Bun.$`bun check --no-script -p .`.cwd(app).nothrow().quiet();
  const good = await check();
  expect(good.exitCode, good.stdout.toString() + good.stderr.toString()).toBe(0);
  const file = join(app, 'docs.config.ts');
  const config = await Bun.file(file).text();
  await Bun.write(file, config.replace('radius: 4', 'radios: 4'));
  const bad = await check();
  await Bun.write(file, config);
  expect(bad.stdout.toString() + bad.stderr.toString()).toContain('radios');
}, 60_000);

describe('najimu-docs build', () => {
  beforeAll(async () => {
    const { exitCode, stderr } = await run('build');
    expect(stderr.toString()).toBe('');
    expect(exitCode).toBe(0);
  }, 60_000);

  test('ページ、Markdown、検索、llms.txt、sitemap、404 を書く', async () => {
    const files = await readdir(join(app, 'dist'), { recursive: true });
    expect(files.filter((file) => /\.\w+$/u.test(file) && !file.startsWith('assets/')).toSorted())
      .toMatchInlineSnapshot(`
        [
          "404.html",
          "index.html",
          "install.html",
          "install.md",
          "ja/index.html",
          "ja/install.html",
          "ja/install.md",
          "ja/llms.txt",
          "ja/writing/index.html",
          "ja/writing/index.md",
          "ja/writing/stories.html",
          "ja/writing/stories.md",
          "llms.txt",
          "search/en.json",
          "search/ja.json",
          "sitemap.xml",
          "writing/index.html",
          "writing/index.md",
          "writing/stories.html",
          "writing/stories.md",
        ]
      `);
    expect(await read('llms.txt')).toContain(
      '- [Stories](https://example.com/kura/writing/stories.md)',
    );
  });

  test('設定の名前、色、言葉、行き先が入り、Najimu のものは出ない', async () => {
    const html = await read('ja/install.html');
    expect(html).toContain('<title>入れる | Kura</title>');
    expect(html).toContain('--najimu-accent:light-dark(#4a4ac4, #a9a9f5)');
    expect(html).toContain('さがす');
    expect(html).toContain('自由に使えます。');
    expect(html).toContain('href="/kura/ja/writing/"');
    expect(html).toContain('href="https://www.npmjs.com/package/@example/kura"');
    expect(html).toContain('次のコマンドで入れます。');
    expect(html).not.toContain('Najimu');
    expect(await read('index.html')).toContain('<h1 class="g-name">');
  });

  test('ビルドだけの部品と、動く部品を本文に描く。動く部品だけがスクリプトになる', async () => {
    const html = await read('install.html');
    expect(html).toContain('<p class="version" lang="en">1.2.3</p>');
    expect(html).toContain('0 times');
    const folder = join(app, 'dist/assets');
    const names = await readdir(folder);
    const scripts = await Promise.all(
      names
        .filter((name) => name.endsWith('.js'))
        .map((name) => Bun.file(join(folder, name)).text()),
    );
    expect(scripts.join('\n')).toContain(' times');
    expect(scripts.join('\n')).not.toContain('1.2.3');
  });

  test('まだ無い訳のページは原文を出し、そう書く。印の無い訳には書かない', async () => {
    const late = 'このページの訳は、原文の最近の変更にまだ追いついていません。';
    const [missing, there] = await Promise.all([
      read('ja/writing/stories.html'),
      read('ja/install.html'),
    ]);
    expect(missing).toContain('First story');
    expect(missing).toContain(late);
    expect(there).not.toContain(late);
  });

  test('設定に書かなければ、意味の検索のものは何も出ない', async () => {
    const assets = await readdir(join(app, 'dist/assets'));
    expect(assets.filter((name) => name.startsWith('meaning'))).toEqual([]);
  });

  test('ブラウザーで動く: 色が設定のもので、部品を押せて、検索で見つかる', async () => {
    const { look, until, type } = await openPreview('install');
    expect(await look("matchMedia('(prefers-color-scheme: dark)').matches")).toBe(false);
    expect(await look('getComputedStyle(document.body).backgroundColor')).toBe(
      'rgb(237, 240, 245)',
    );
    const button = 'document.querySelector(\'[data-island="Counter"] button\')';
    await until(`(${button}.click(), ${button}.textContent !== '0 times')`);
    await type('button save');
    await until(
      "document.querySelector('dialog[open] [role=option]')?.textContent.includes('First story')",
    );
  }, 60_000);
});

describe('間違い', () => {
  const withPage = async (file: string, change: (text: string) => string) => {
    const path = join(app, 'docs', file);
    const text = await Bun.file(path).text();
    await Bun.write(path, change(text));
    const { exitCode, stderr } = await run('build');
    await Bun.write(path, text);
    return { exitCode, said: stderr.toString() };
  };

  test('切れたリンクと、目次に無いページで止まる', async () => {
    const dead = await withPage('install.md', (text) => `${text}\n[x](./none.md)\n`);
    expect(dead.exitCode).toBe(1);
    expect(dead.said).toContain('install.html: /kura/none leads nowhere');
    const lost = await withPage('README.md', (text) => text.replace(/^- \[Stories.*$/mu, ''));
    expect(lost.exitCode).toBe(1);
    expect(lost.said).toContain('docs/writing/stories.md is not in docs/README.md');
  }, 60_000);

  test('原文が変わって印と合わなくなった訳は、ページの上で知らせる', async () => {
    const page = join(app, 'docs/ja/install.md');
    const text = await Bun.file(page).text();
    await Bun.write(page, stamp('older', text));
    await run('build');
    await Bun.write(page, text);
    expect(await read('ja/install.html')).toContain('原文の最近の変更にまだ追いついていません。');
  }, 60_000);

  test('ほかのファイルのあるフォルダーは、消さない', async () => {
    const config = join(app, 'docs.config.ts');
    const text = await Bun.file(config).text();
    await Bun.write(config, text.replace("name: 'Kura',", "name: 'Kura', out: 'parts',"));
    const { exitCode, stderr } = await run('build');
    await Bun.write(config, text);
    expect(exitCode).toBe(1);
    expect(stderr.toString()).toContain('has other files in it');
    expect(await Bun.file(join(app, 'parts/Counter.tsx')).exists()).toBe(true);
  }, 60_000);

  test('コマンドの書き間違いには、使い方を出す', async () => {
    const { exitCode, stderr } = await run('biuld');
    expect(exitCode).toBe(1);
    expect(stderr.toString()).toContain('usage: najimu-docs');
  });
});
