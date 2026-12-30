/**
 * いまのブランチのカタログを、分かれる前のカタログと見くらべられる形で作る（`mise run catalog:compare`）。
 *
 *   bun scripts/site/catalogPreview.ts [比べる相手のブランチ。無ければ origin/main]
 *
 * 出力は apps/site/.build/preview。直下がいまのブランチ、before/ が分かれた所の commit のカタログで、
 * `?path=/review/` に変わった見本の一覧が出る（Soroe の --compare と --review）。
 * PR では .github/workflows/preview.yml がこれを作り、site.yml が <サイト>/pr/<番号>/ に出す。
 */
import { join, resolve } from 'node:path';

import { linkJapaneseFont } from '../../apps/site/japaneseFont';
import { SITE } from '../../apps/site/meta';
import { withTrees } from './worktree';

const root = resolve(import.meta.dir, '../..');
const CATALOG = 'apps/catalog';
const out = join(root, 'apps/site/.build/preview');
const before = join(out, 'before');

const [target = 'origin/main'] = process.argv.slice(2);
// GitHub が PR と main を合わせた commit では、合わせた main そのものになる
const base = await Bun.$`git merge-base ${target} HEAD`.cwd(root).text();
// `=` の前に / があると、Soroe は題名と読まない
const title = target.split('/').at(-1) ?? target;

// 出力のフォルダは soroe build が空にするので、いまのブランチを先に作る
await Bun.$`bunx --bun soroe build -o ${out} --compare ${`${title}=./before`} --review ${target}`.cwd(
  join(root, CATALOG),
);
await withTrees(async ({ at, env }) => {
  const tree = await at(base.trim());
  // カタログは、0.2.1-alpha.1 の後まで packages/ にあった
  const isMoved = await Bun.file(join(tree, CATALOG, 'package.json')).exists();
  const catalog = join(tree, isMoved ? CATALOG : 'packages/catalog');
  await Bun.$`bunx --bun soroe build -o ${before}`.cwd(catalog).env(env);
});
// 書体は公開中の main のものを借りる。両側で同じ字になり、1 つにつき 5 MB 軽い
await Promise.all([out, before].map((catalog) => linkJapaneseFont(catalog, `${SITE}main/`)));
