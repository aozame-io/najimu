/**
 * npm に出す形を、このリポジトリの外のアプリに入れて使う。アプリ（fixtures/site）は Najimu と違うプロジェクトで、
 * 設定 1 ファイルと Markdown からガイドを作る。
 */
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { cp, mkdir, mkdtemp, readdir, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

import { warmChrome } from '../../../tests/chrome';
import { install, PACK_TIME } from '../../../tests/packed';
import { stamp } from '../src/translations';

warmChrome();

let app: string;
let view: Bun.WebView | undefined;
let preview: Bun.Subprocess | undefined;

const read = (file: string): Promise<string> => Bun.file(join(app, 'dist', file)).text();
const run = (...args: readonly string[]) =>
  Bun.$`${process.execPath} node_modules/@najimu/docs/cli.js ${args}`.cwd(app).nothrow().quiet();

/** ほかから入れるもの。このリポジトリのものを使う。その依存は、もとの場所から見つかる */
const OTHERS = ['markdown-it', 'minisearch', 'preact', 'preact-render-to-string', 'shiki'];

/** ビルドしたサイトを Chrome で開く */
async function openPreview(path: string) {
  preview?.kill();
  view?.close();
  const started = Bun.spawn(
    [process.execPath, 'node_modules/@najimu/docs/cli.js', 'preview', '--port', '0'],
    { cwd: app, stdout: 'pipe' },
  );
  preview = started;
  const { value } = await started.stdout.getReader().read();
  const address = new TextDecoder().decode(value).trim();
  const opened = new Bun.WebView({ width: 1200, height: 900 });
  view = opened;
  await opened.navigate(address + path);
  const look = (script: string): Promise<unknown> => opened.evaluate(script);
  const until = async (script: string, tries = 100): Promise<void> => {
    if ((await look(script)) === true) return;
    if (tries === 0) throw new Error(`never: ${script}`);
    await Bun.sleep(50);
    await until(script, tries - 1);
  };
  /** 検索を開いて、欄の中身を替える */
  const type = async (text: string): Promise<void> => {
    const field = "document.querySelector('dialog[open] input')";
    await until(`(${field} ?? document.querySelector('.g-search').click(), ${field} !== null)`);
    await look(`(() => {
      const field = ${field};
      field.value = ${JSON.stringify(text)};
      field.dispatchEvent(new InputEvent('input', { bubbles: true }));
    })()`);
  };
  return { look, until, type };
}

beforeAll(async () => {
  app = await mkdtemp(join(tmpdir(), 'najimu-docs-app-'));
  await cp(join(import.meta.dir, 'fixtures/site'), app, { recursive: true });
  await install(join(app, 'node_modules'), 'docs');
  await mkdir(join(app, 'node_modules/@types'), { recursive: true });
  const modules = dirname(dirname(Bun.resolveSync('preact/package.json', import.meta.dir)));
  await Promise.all(
    [...OTHERS, '@types/bun', 'bun-types'].map((name) =>
      symlink(resolve(modules, name), join(app, 'node_modules', name)),
    ),
  );
}, PACK_TIME);
afterAll(async () => {
  view?.close();
  preview?.kill();
  await rm(app, { recursive: true, force: true });
});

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

describe('意味の近いページも出す検索', () => {
  const runtime = 'node_modules/onnxruntime-web';
  let config: string;

  beforeAll(async () => {
    const file = join(app, 'docs.config.ts');
    config = await Bun.file(file).text();
    await Bun.write(
      file,
      config.replace(
        "name: 'Kura',",
        "name: 'Kura', search: { meaning: { exclude: ['install.md'] } },",
      ),
    );
  });
  afterAll(() => Bun.write(join(app, 'docs.config.ts'), config));

  test('onnxruntime-web が無ければ、入れ方を言って止まる', async () => {
    const { exitCode, stderr } = await run('build');
    expect(exitCode).toBe(1);
    expect(stderr.toString()).toContain('bun add --dev onnxruntime-web');
  }, 60_000);

  test('文で聞くと、言葉の結果の上に足す。選んでいる行は動かない', async () => {
    await Promise.all(
      ['onnxruntime-web', 'onnxruntime-common'].map((name) =>
        symlink(
          dirname(Bun.resolveSync(`${name}/package.json`, import.meta.dir)),
          join(app, 'node_modules', name),
        ),
      ),
    );
    expect(await Bun.file(join(app, runtime, 'package.json')).exists()).toBe(true);
    const { exitCode, stderr } = await run('build');
    expect(stderr.toString()).toBe('');
    expect(exitCode).toBe(0);
    expect(await read('search/licenses.txt')).toContain('Copyright (c) Microsoft Corporation');

    const { look, until, type } = await openPreview('ja/install');
    await type('入れます');
    await until("document.querySelector('dialog[open] [role=option]') !== null");
    // 短くはないが、見出しにある言葉ではない。言葉の結果が先に出て、読み込めたら上に足される
    await type('次のコマンドをどうやって入れますか');
    await until("document.querySelector('dialog[open] [role=group]')?.ariaLabel === '入れる'");
    await until(
      "document.querySelector('dialog[open] [role=group]')?.ariaLabel === '意味の近いページ'",
      600,
    );
    const near = await look(
      "Array.from(document.querySelectorAll('dialog[open] [role=group]')[0].children, (row) => row.textContent).join()",
    );
    expect(near).toContain('書く');
    // exclude のページは出ない
    expect(near).not.toContain('入れる');
    const chosen =
      "document.querySelector('dialog[open] [data-active]').closest('[role=group]').ariaLabel";
    expect(await look(chosen)).toBe('入れる');
    // 次の文からは、いちばん上が選ばれている
    await type('次のコマンドをどうやって入れますかね');
    await until(`${chosen} === '意味の近いページ'`);
    // 短い言葉に戻すと、言葉の結果が上に戻る
    await type('コマンド');
    await until("document.querySelector('dialog[open] [role=group]')?.ariaLabel === '入れる'");
  }, 120_000);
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
