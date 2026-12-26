/**
 * Najimu のガイド（docs/）の、ページの中で動く見本。`live` と書いたコードを、そのまま React で動かす
 * （読む人が見るコードと、動いているものを同じにするため）。見本は `export default` した部品 1 つ。
 *
 * サイトの CSS と混ざらないように iframe で出す。1 枚の HTML（`?show=<ページ>-<名前>`）を全部の見本で使う。
 */
import { rm } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';

import { packAll } from '../../scripts/packAll';
import { translationOf } from '../locales';
import { parseBlocks } from './blocks';
import { exampleKey, EXAMPLES_DIR } from './markdown';

/** 書き出すコードに置く文字列。`<` などは、コードの中でも HTML の中でも文字列のままに読まれる形にする */
const literal = (value: string): string =>
  JSON.stringify(value).replaceAll(
    /[<>\u2028\u2029]/gu,
    (char) => `\\u${(char.codePointAt(0) ?? 0).toString(16).padStart(4, '0')}`,
  );

/** 見本を出すページの見た目。見本の検査（scripts/docsSnippets.ts）も、同じ背景と字の色で見る */
export const EXAMPLE_PAGE = `body {
  padding: 24px;
  margin: 0;
  font: var(--najimu-text-m) / 1.45 var(--najimu-font);
  color: var(--najimu-text);
  background: var(--najimu-bg);
}
/* \`AppLayout\` は窓いっぱいになる。枠は中身に合わせて伸びるので、窓の高さのままだと伸び続ける */
body:has(> #root .najimu-appLayout-app-layout) {
  padding: 0;
}
.najimu-appLayout-app-layout {
  min-height: 300px;
}
`;

const PAGE = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <title>Najimu example</title>
    <link rel="stylesheet" href="styles.css" />
    <style>
${EXAMPLE_PAGE}    </style>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="main.js"></script>
  </body>
</html>
`;

/** 見本を全部 `outdir` に束ねる。`temp` は途中のファイルを置く所で、react が見つかるようにリポジトリの中にする */
export async function buildExamples(docs: string, outdir: string, temp: string): Promise<string[]> {
  await Promise.all([outdir, temp].map((dir) => rm(dir, { recursive: true, force: true })));
  // 使う人と同じく、npm に出す形を node_modules から読む
  const scope = await packAll(temp);

  const shown = new Map<string, string>();
  const found = await Array.fromAsync(new Bun.Glob('**/*.md').scan({ cwd: docs }));
  // 訳のコードは原文と同じ（scripts/docsTranslations.ts が見る）
  const pages = found.filter((page) => translationOf(page) === undefined);
  const texts = await Promise.all(pages.map((page) => Bun.file(join(docs, page)).text()));
  const files = pages.flatMap((page, i) => {
    const blocks = parseBlocks(page, texts[i] ?? '');
    if (!blocks.some(({ attrs }) => attrs.has('live'))) return [];
    return blocks.flatMap(({ attrs, body }) => {
      const file = attrs.get('file');
      if (file === undefined || attrs.has('project')) return [];
      const path = join(temp, exampleKey(page), file);
      if (attrs.has('live')) shown.set(exampleKey(page, file), path);
      return [{ path, body }];
    });
  });
  // 同じ page に同じ file が 2 つあれば、後ろのほうを書く
  const bodies = new Map(files.map(({ path, body }) => [path, body]));
  await Promise.all([...bodies].map(([path, body]) => Bun.write(path, body)));
  const imports = [...shown].map(
    ([key, path]) => `${literal(key)}: () => import(${literal(path)}),`,
  );
  const entry = join(temp, 'main.tsx');
  await Bun.write(
    entry,
    `import { UiProvider } from '@najimu/ui/react';
import { createRoot } from 'react-dom/client';
const all: Record<string, () => Promise<{ default: () => React.ReactNode }>> = {
${imports.join('\n')}
};
const query = new URLSearchParams(location.search);
const Example = (await all[query.get('show') ?? '']?.())?.default;
const container = document.querySelector('#root');
if (Example !== undefined && container !== null) {
  const root = createRoot(container);
  const draw = (theme: string) =>
    root.render(
      <UiProvider locale="en-US" theme={theme === 'dark' ? 'dark' : 'light'}>
        <Example />
      </UiProvider>,
    );
  draw(query.get('theme') ?? 'light');
  addEventListener('message', ({ origin, data }) => {
    if (origin === location.origin && typeof data?.najimuTheme === 'string') draw(data.najimuTheme);
  });
}
`,
  );
  await Bun.build({
    entrypoints: [entry],
    outdir,
    minify: true,
    splitting: true,
    naming: { entry: '[name].[ext]', chunk: '[name]-[hash].[ext]' },
    define: { 'process.env.NODE_ENV': '"production"' },
    plugins: [
      {
        // スタイルは下の styles.css にまとめる。部品が読み込む CSS を残すと、見本ごとのファイルに散らばる
        name: 'no-styles',
        setup: (build) => {
          build.onLoad({ filter: /\.css$/u }, () => ({ contents: '', loader: 'js' }));
        },
      },
    ],
  });
  const packages = await Array.fromAsync(new Bun.Glob('*/styles.css').scan({ cwd: scope }));
  const styles = await Promise.all(
    // `ui` が先。ほかのパッケージの CSS は、その後ろに置く決まり（docs/install.md）
    packages
      .toSorted((a, b) => Number(b.startsWith('ui/')) - Number(a.startsWith('ui/')))
      .map((file) => Bun.file(join(scope, file)).text()),
  );
  await Bun.write(join(outdir, 'styles.css'), styles.join('\n'));
  await Bun.write(join(outdir, 'index.html'), PAGE);
  return [...shown.keys()];
}

type Response = {
  setHeader: (name: string, value: string) => void;
  end: (body: Uint8Array) => void;
};

async function send(path: string, response: Response, next: () => void): Promise<void> {
  const file = Bun.file(path);
  if (!(await file.exists())) {
    next();
    return;
  }
  response.setHeader('Content-Type', file.type);
  response.end(await file.bytes());
}

/** `mise run site:dev` で見本を出す Vite のプラグイン。見本を直したら、サーバーを起こし直す */
export const examplesInDev = (docs: string, cache: string) => ({
  name: 'najimu-examples',
  apply: 'serve' as const,
  async configureServer(server: {
    middlewares: {
      use: (
        handler: (
          request: { url?: string | undefined },
          response: Response,
          next: () => void,
        ) => void,
      ) => void;
    };
  }) {
    const outdir = join(cache, 'ui-examples');
    await buildExamples(docs, outdir, join(cache, 'ui-examples-source'));
    server.middlewares.use((request, response, next) => {
      const { pathname } = new URL(request.url ?? '/', 'http://localhost');
      if (!pathname.includes(`/${EXAMPLES_DIR}/`)) {
        next();
        return;
      }
      const name = extname(pathname) === '' ? 'index.html' : basename(pathname);
      void send(join(outdir, name), response, next);
    });
  },
});
