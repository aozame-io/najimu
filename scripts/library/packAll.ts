/**
 * npm に出す形を、`<folder>/node_modules/@najimu/<名前>` に全部そろえる。サイトの見本（apps/site/ui/examples.ts）とコードの検査
 * （docsSnippets.ts）が、使う人と同じ入り方で部品を読むため。パッケージの一覧は書かない: pack.ts のあるものが、出すもの。
 */
import { mkdir, rm } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';

const root = resolve(import.meta.dir, '../..');

/** 出すパッケージの名前（`ui`・`charts` など） */
async function packedNames(): Promise<string[]> {
  const files = await Array.fromAsync(new Bun.Glob('packages/*/pack.ts').scan({ cwd: root }));
  return files.map((file) => basename(dirname(file))).toSorted();
}

/** 書き出した先（`…/node_modules/@najimu`）を返す */
export async function packAll(folder: string): Promise<string> {
  const scope = join(folder, 'node_modules/@najimu');
  await rm(scope, { recursive: true, force: true });
  await mkdir(scope, { recursive: true });
  const names = await packedNames();
  // 型を束ねるのにメモリーを使うので、全部は並べない
  const packNext = async (): Promise<void> => {
    const name = names.shift();
    if (name === undefined) return;
    await Bun.$`bun packages/${name}/pack.ts ${join(scope, name)}`.cwd(root).quiet();
    await packNext();
  };
  await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) }, packNext));
  return scope;
}
