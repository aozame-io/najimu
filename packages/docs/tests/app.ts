/** npm に出す形の @najimu/docs を入れた、このリポジトリの外のアプリ（fixtures/site）。試験のファイルごとに 1 つ作る。 */
import { afterAll, beforeAll } from 'bun:test';
import { cp, mkdir, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

import { warmChrome } from '../../../tests/support/chrome';
import { install, PACK_TIME } from '../../../tests/support/packed';

export const app = join(tmpdir(), `najimu-docs-app-${crypto.randomUUID()}`);
let view: Bun.WebView | undefined;
let preview: Bun.Subprocess | undefined;

export const read = (file: string): Promise<string> => Bun.file(join(app, 'dist', file)).text();
export const run = (...args: readonly string[]) =>
  Bun.$`${process.execPath} node_modules/@najimu/docs/cli.js ${args}`.cwd(app).nothrow().quiet();

/** ほかから入れるもの。このリポジトリのものを使う。その依存は、もとの場所から見つかる */
const OTHERS = ['markdown-it', 'minisearch', 'preact', 'preact-render-to-string', 'shiki'];

/** ビルドしたサイトを Chrome で開く */
export async function openPreview(path: string) {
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

/** 試験のファイルの頭で呼ぶ */
export function setupApp(): void {
  warmChrome();
  beforeAll(async () => {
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
}
