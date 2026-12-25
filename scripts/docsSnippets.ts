/**
 * docs/ のコードを、npm に出す形の部品（packAll.ts）に当てて型を確かめる（`mise run docs:check`）。
 *
 * `file=<パス>` と書いたコードは、ページごとに作る小さなプロジェクト（docs/.snippets。git には入れない）のそのパスに書く。
 * 同じパスのコードがぶつかるときは `project=<名前>` で分ける（`project=main,<名前>` は両方に書く）。
 * ts / tsx / js / jsx のコードには、`file=…` か、単独では動かせないものの印の `nocheck` が要る。
 *
 * `live` と書いたコードがページの中で動くかは、サイトのビルド（site/ui/examples.ts）が見る。
 */
import { rm } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';

import { translationOf } from '../site/locales';
import { parseBlocks, type Snippet } from '../site/ui/blocks';
import { packAll } from './packAll';

const ROOT = resolve(import.meta.dir, '..');
const DOCS = join(ROOT, 'docs');
const OUT = join(DOCS, '.snippets');
/** 確かめるか、確かめない理由を書くかする言語 */
const CODE = new Set(['ts', 'tsx', 'js', 'jsx', 'mjs']);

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
    });
  });
if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}

await rm(OUT, { recursive: true, force: true });
await packAll(OUT);
await Promise.all([...written].map(([path, body]) => Bun.write(join(OUT, path), body)));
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
process.exit(checked.exitCode);
