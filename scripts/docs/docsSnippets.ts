/**
 * docs/ のコードを、npm に出す形の部品（packAll.ts）に当てて型を確かめる（`mise run docs:check`）。
 *
 * `file=<パス>` と書いたコードは、ページごとに作る小さなプロジェクト（docs/.snippets。git には入れない）のそのパスに書く。
 * 同じパスのコードがぶつかるときは `project=<名前>` で分ける（`project=main,<名前>` は両方に書く）。
 * ts / tsx / js / jsx のコードには、`file=…` か、単独では動かせないものの印の `nocheck` が要る。
 *
 * `live` と書いたコードは、サイトのページの中でも動く見本。`--test` を付けると（`mise run test:docs`）、1 つずつを
 * 明暗の両方で Chrome に描いて、エラーが出ないかと a11y を `soroe test` で確かめる。
 */
import { rm } from 'node:fs/promises';
import { basename, join, relative, resolve } from 'node:path';

import { translationOf } from '../../apps/site/locales';
import { parseBlocks, type Snippet } from '../../apps/site/ui/blocks';
import { writeExampleFiles } from '../../apps/site/ui/exampleFiles';
import { EXAMPLE_PAGE } from '../../apps/site/ui/examples';
import { packAll } from '../library/packAll';

const ROOT = resolve(import.meta.dir, '../..');
const DOCS = join(ROOT, 'docs');
const OUT = join(DOCS, '.snippets');
/** 確かめるか、確かめない理由を書くかする言語 */
const CODE = new Set(['ts', 'tsx', 'js', 'jsx', 'mjs']);

/** `live` のコードを描くストーリー。コードの隣に置く */
const liveStory = (
  title: string,
  file: string,
): string => `import { UiProvider } from '@najimu/ui/react';

import Example from './${basename(file, '.tsx')}';

export default {
  title: '${title}',
  component: Example,
  render: ({ theme }: { theme: 'light' | 'dark' }) => (
    <UiProvider locale="en-US" theme={theme}>
      <Example />
    </UiProvider>
  ),
};

export const Light = { args: { theme: 'light' } };
export const Dark = { args: { theme: 'dark' } };
`;

const SOROE_CONFIG = `import { defineConfig } from '@soroe/soroe';

export default defineConfig({
  title: 'Guide',
  renderer: 'react',
  stories: ['**/*.live.stories.tsx'],
  addons: ['@soroe/addon-a11y'],
  staticDirs: [{ from: '.soroe/files', to: '/' }],
});
`;

/** a11y の違反は、`test: 'error'` と書いて初めて落ちる。色の対比も見るので、`ui` を先頭に全部の CSS を読む */
const previewOf = (
  styles: string[],
): string => `${styles.map((file) => `import '@najimu/${file}';`).join('\n')}
import './page.css';

export default {
  parameters: { a11y: { test: 'error', rules: { 'target-size': { enabled: true } } } },
};
`;

const where = ({ page, line }: Snippet): string => `docs/${page}:${String(line)}`;

const files = await Array.fromAsync(new Bun.Glob('**/*.md').scan({ cwd: DOCS }));
// 訳のコードは原文と同じもの（docsTranslations.ts が見る）なので、原文の分だけ確かめる
const pages = files
  .map((file) => file.replaceAll('\\', '/'))
  .filter((file) => translationOf(file) === undefined)
  .toSorted();
const texts = await Promise.all(pages.map((page) => Bun.file(join(DOCS, page)).text()));

const problems: string[] = [];
const written = new Map<string, string>();
const stories = new Map<string, string>();
let unchecked = 0;
pages
  .flatMap((page, i) => parseBlocks(page, texts[i] ?? ''))
  .forEach((block) => {
    const file = block.attrs.get('file');
    if (file === undefined) {
      if (!CODE.has(block.lang)) return;
      if (block.attrs.has('nocheck')) unchecked += 1;
      else problems.push(`${where(block)}: ${block.lang} のコードに file=… も nocheck も無い`);
      return;
    }
    if (file === '' || file.startsWith('/') || file.split('/').includes('..')) {
      problems.push(`${where(block)}: file= はプロジェクトの中のパスにする`);
      return;
    }
    const slug = block.page.replace(/\.md$/u, '').replaceAll('/', '__');
    (block.attrs.get('project') ?? 'main').split(',').forEach((project) => {
      const path = join(project === 'main' ? slug : `${slug}--${project}`, file);
      if (written.has(path))
        problems.push(`${where(block)}: ${path} が 2 つある（project= で分ける）`);
      written.set(path, block.body);
      if (block.attrs.has('live'))
        stories.set(
          path.replace(/\.tsx$/u, '.live.stories.tsx'),
          liveStory(path.replace(/\.tsx$/u, ''), file),
        );
    });
  });
if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}

await rm(OUT, { recursive: true, force: true });
const scope = await packAll(OUT);
const styles = await Array.fromAsync(new Bun.Glob('*/styles.css').scan({ cwd: scope }));
await Bun.write(join(OUT, '.soroe/page.css'), EXAMPLE_PAGE);
await Bun.write(
  join(OUT, '.soroe/preview.ts'),
  previewOf(styles.toSorted((a, b) => Number(b.startsWith('ui/')) - Number(a.startsWith('ui/')))),
);
await writeExampleFiles(join(OUT, '.soroe/files'));
await Bun.write(join(OUT, 'soroe.config.ts'), SOROE_CONFIG);
await Promise.all([...written, ...stories].map(([path, body]) => Bun.write(join(OUT, path), body)));
await Bun.write(
  join(OUT, 'tsconfig.json'),
  JSON.stringify({
    extends: '../../tsconfig.json',
    compilerOptions: { jsx: 'react-jsx', jsxImportSource: 'react' },
    // `.` と書くと、名前が点で始まるこのフォルダの中が 1 つも入らない
    include: ['**/*', '../../types/**/*'],
    exclude: ['node_modules'],
  }),
);
console.log(
  `docs: ${String(written.size)} files from ${String(pages.length)} pages (${String(unchecked)} marked nocheck)`,
);
const checked = await Bun.$`bun check --no-script -p ${relative(ROOT, OUT)}`.cwd(ROOT).nothrow();
if (checked.exitCode !== 0) process.exit(checked.exitCode);
if (process.argv.includes('--test')) {
  console.log(`docs: ${String(stories.size)} live examples in Chrome, light and dark`);
  const tested = await Bun.$`bunx --bun soroe test`.cwd(OUT).nothrow();
  process.exit(tested.exitCode);
}
