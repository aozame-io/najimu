/** 書きながら開くサーバー（`najimu-docs dev`）。ページは開くたびに描き、直すと開いているページに知らせる */
import { afterAll, beforeAll, expect, test } from 'bun:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';

const FILES: Readonly<Record<string, string>> = {
  'docs/README.md': '# Guide\n\n## Start\n\n- [Install](./install.md)\n',
  'docs/index.md': '# Tools\n\nHello.\n',
  'docs/install.md': '# Install\n\nRun the installer.\n',
  'docs/note.txt': 'beside the pages',
  'docs/ja/README.md': '# ガイド\n\n## はじめに\n\n- [入れる](./install.md)\n',
  'docs/ja/index.md': '# 道具\n\nこんにちは。\n',
  'docs/ja/install.md': '# 入れる\n\nインストーラーを動かします。\n',
};

let root: string;
let server: Bun.Subprocess<'ignore', 'pipe', 'inherit'>;
let base: string;
const get = (path: string): Promise<Response> => fetch(new URL(path, base), { redirect: 'manual' });
const page = async (path: string): Promise<[number, string]> => {
  const answer = await get(path);
  return [answer.status, await answer.text()];
};
const textOf = async (path: string): Promise<string> => {
  const [, text] = await page(path);
  return text;
};

beforeAll(async () => {
  root = await mkdtemp(join(import.meta.dir, 'site-'));
  await Promise.all(Object.entries(FILES).map(([file, text]) => Bun.write(join(root, file), text)));
  server = Bun.spawn([process.execPath, join(import.meta.dir, 'serveSite.ts'), root], {
    stdin: 'ignore',
    stdout: 'pipe',
    stderr: 'inherit',
  });
  const { value } = await server.stdout.getReader().read();
  base = new TextDecoder().decode(value).trim();
}, 60_000);
afterAll(async () => {
  server.kill();
  await server.exited;
  await rm(root, { recursive: true, force: true });
});

test('ページは .html が無くても開き、直すと読み直す仕掛けが入る', async () => {
  const [status, html] = await page('install');
  expect(status).toBe(200);
  expect(html).toContain('Run the installer.');
  expect(html).toContain('__reload');
  expect(await page('install.html')).toEqual([200, html]);
  expect(await textOf('ja/')).toContain('こんにちは。');
});

test('Markdown、検索、ページのそばのファイル、作る人のものにも答える', async () => {
  const markdown = await get('install.md');
  expect(markdown.headers.get('Content-Type')).toBe('text/markdown; charset=utf-8');
  expect(await markdown.text()).toContain('Run the installer.');
  expect(await page('gone.md')).toEqual([404, '']);
  const search = async (code: string): Promise<string> => textOf(`search/${code}.json`);
  expect(await search('en')).toContain('installer');
  expect(await search('en')).not.toContain('インストーラー');
  expect(await search('ja')).toContain('インストーラー');
  expect(await page('note.txt')).toEqual([200, 'beside the pages']);
  expect(await page('own.txt')).toEqual([200, 'own own.txt']);
});

test('無いページは 404 の画面、サイトの外の住所はサイトへ、フォルダーの外は出さない', async () => {
  const [status, html] = await page('gone');
  expect(status).toBe(404);
  expect(html).toContain('</html>');
  const outside = await get('/');
  expect([outside.status, outside.headers.get('Location')]).toEqual([302, new URL(base).pathname]);
  await Bun.write(join(root, 'secret.txt'), 'secret');
  expect(await textOf('..%2fsecret.txt')).not.toContain('secret');
});

test('ページを直すと、開いているページに知らせ、次に開くと新しい', async () => {
  const stop = new AbortController();
  const events = await fetch(new URL('__reload', base), { signal: stop.signal });
  expect(events.headers.get('Content-Type')).toBe('text/event-stream');
  const reader = events.body?.pipeThrough(new TextDecoderStream()).getReader();
  const next = async (): Promise<string | undefined> => {
    const part = await reader?.read();
    return part?.value;
  };
  expect(await next()).toContain('open');
  await Bun.write(join(root, 'docs/install.md'), '# Install\n\nIt is there already.\n');
  expect(await next()).toContain('changed');
  stop.abort();
  expect(await textOf('install')).toContain('It is there already.');
});
