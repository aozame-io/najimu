/**
 * サンプルアプリを、そのまま置けるファイルにする（サイトの apps/）。
 *
 * 使う人と同じく、npm に出す形の部品で組み立てる。`folder` は packAll.ts が部品を `node_modules/@najimu` に置いたフォルダで、
 * サンプルのコードをその隣に写してから束ねる。React と Preact のアプリは 1 つずつの束、hono のアプリは書き出した HTML になる。
 */
import { cp, rm } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';

import { APPS, type App } from './shared/apps';
import { LANGUAGES } from './shared/language';
import { libraryPage } from './shared/links';
import { LOOKS } from './shared/looks';

const HERE = import.meta.dir;

/** `fonts/ja.css` は apps/site/japaneseFont.ts が作る */
const page = (title: string, app: string, up: string, script: string, style: string): string =>
  `<!doctype html>
<html lang="en" data-app="${app}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />
    <title>${title}</title>
    <link rel="stylesheet" href="${up}fonts/ja.css" />
    <link rel="stylesheet" href="${style}" />
    <style>body { margin: 0; }</style>
  </head>
  <body>
    <div id="bar"></div>
    <div id="app"></div>
    <script type="module" src="${script}"></script>
  </body>
</html>
`;

const TITLES = {
  cafe: 'Order at a café',
  monitor: 'Watch a plant',
  watch: 'Watch a web shop',
  trip: 'Plan a trip',
  radio: 'Listen at night',
  quiz: 'A quiz for children',
} as const;

async function bundle(source: string, modules: string[], outdir: string): Promise<string[]> {
  const entry = join(source, `entry-${basename(outdir)}.ts`);
  await Bun.write(entry, modules.map((file) => `import './${file}';\n`).join(''));
  const { outputs } = await Bun.build({
    entrypoints: [entry],
    outdir,
    minify: true,
    naming: '[name]-[hash].[ext]',
    define: { 'process.env.NODE_ENV': '"production"' },
  });
  return outputs.map(({ path }) => basename(path));
}

const named = (files: string[], ending: string): string =>
  files.find((file) => file.endsWith(ending)) ?? '';

async function buildApp(source: string, app: App, outdir: string): Promise<void> {
  if (app.id === 'library') {
    await buildLibrary(source, outdir);
    return;
  }
  const folder = app.framework === 'React' ? 'react' : 'preact';
  const files = await bundle(source, ['preact/barMain', `${folder}/${app.id}/main`], outdir);
  await Bun.write(
    join(outdir, 'index.html'),
    page(`${TITLES[app.id]} – Najimu`, app.id, '../../', named(files, '.js'), named(files, '.css')),
  );
}

/** サーバーの代わりに、全部のページをここで描いてファイルにする */
async function buildLibrary(source: string, outdir: string): Promise<void> {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- 写した hono/library/main.tsx の形
  const { pages } = (await import(pathToFileURL(join(source, 'hono/library/main.tsx')).href)) as {
    pages: () => Map<string, string>;
  };
  await Promise.all([...pages()].map(([file, html]) => Bun.write(join(outdir, file), html)));
  const styles = await Promise.all(
    [
      join(source, '../node_modules/@najimu/ui/styles.css'),
      join(HERE, 'hono/library/library.css'),
    ].map((file) => Bun.file(file).text()),
  );
  await Bun.write(join(outdir, 'styles.css'), styles.join('\n'));
  // フォルダだけを開いた人は、英語の、このアプリの見た目のページへ
  const first = libraryPage('en', 'paper', LOOKS.paper.theme);
  await Bun.write(
    join(outdir, 'index.html'),
    `<!doctype html><html lang="en"><meta charset="utf-8"><title>Najimu</title><meta http-equiv="refresh" content="0; url=${first}"><a href="${first}">Events of a library</a></html>\n`,
  );
}

/** 全部を `outdir` に書く。`folder` には、先に packAll で部品を置いておく */
export async function buildSamples(outdir: string, folder: string): Promise<void> {
  const source = join(folder, 'samples');
  await Promise.all([outdir, source].map((dir) => rm(dir, { recursive: true, force: true })));
  await Promise.all(
    ['shared', 'react', 'preact', 'hono'].map((dir) =>
      cp(join(HERE, dir), join(source, dir), {
        recursive: true,
        // 部品をソースから読むための設定なので、npm の形には要らない
        filter: (file) => basename(file) !== 'tsconfig.json',
      }),
    ),
  );
  const files = await bundle(source, ['preact/home/main'], join(outdir, 'home'));
  await Bun.write(
    join(outdir, 'index.html'),
    page(
      'Sample apps – Najimu',
      'home',
      '../',
      `home/${named(files, '.js')}`,
      `home/${named(files, '.css')}`,
    ),
  );
  await Promise.all(APPS.map((app) => buildApp(source, app, join(outdir, app.id))));
}

/** サイトにあるはずのページ。リンク切れの検査と試験が使う */
export const samplePages = (): string[] => [
  'index.html',
  ...APPS.map(({ id }) => `${id}/index.html`),
  ...LANGUAGES.map(({ id }) => `library/${libraryPage(id, 'paper', 'light')}`),
];
