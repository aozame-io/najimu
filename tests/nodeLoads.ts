/**
 * npm に出す形の部品を、Node.js のサーバーが読めるかを、Node.js を入れずに確かめる。
 * Bun は CSS も拡張子の無い import も読んでしまうので、動かすだけでは分からない。Node.js が止まる所を、
 * import をたどって探す。
 */
import { dirname } from 'node:path';

import { ResolverFactory } from 'oxc-resolver';

/** Node.js と同じく、拡張子もフォルダーの index.js も補わない */
const resolver = new ResolverFactory({
  conditionNames: ['node', 'import', 'module-sync', 'node-addons'],
  extensions: [],
  mainFiles: [],
  builtinModules: true,
});
const transpiler = new Bun.Transpiler({ loader: 'js' });

/** `entry` から先の @najimu のファイルを全部たどって、数を返す。Node.js が読めないものがあれば、並べて落とす */
export async function nodeLoads(entry: string): Promise<number> {
  const seen = new Set<string>();
  const stops: string[] = [];
  const visit = async (file: string): Promise<void> => {
    if (seen.has(file)) return;
    seen.add(file);
    const code = await Bun.file(file).text();
    const next = transpiler.scanImports(code).flatMap(({ kind, path }) => {
      // 動かしてから読むもの（`import()`）は、サーバーで描くときには読まれない
      if (kind !== 'import-statement') return [];
      const found = resolver.sync(dirname(file), path);
      if (found.builtin !== undefined) return [];
      if (found.path === undefined || !/\.[cm]?js$/u.test(found.path)) {
        stops.push(`${file}: ${path}`);
        return [];
      }
      // ほかのパッケージの中までは見ない
      return found.path.includes('/@najimu/') ? [found.path] : [];
    });
    await Promise.all(next.map(visit));
  };
  await visit(entry);
  if (stops.length > 0) throw new Error(`Node.js が読めない import:\n${stops.join('\n')}`);
  return seen.size;
}
