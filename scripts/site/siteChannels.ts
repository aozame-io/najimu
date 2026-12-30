/**
 * 公開するサイトの全チャンネル（apps/site/channels.ts）を apps/site/.build/channels に作る（`mise run site:channels`）。
 * GitHub Pages は 1 回のデプロイでサイト全体を置き換えるので、毎回全部をそろえる。
 *
 * 版のチャンネルは、そのタグの作業ツリーを別に作り、そのタグの scripts/site/site.ts でビルドする
 * （いまの main の道具で昔のソースを組み立てない）。apps/site/channels.ts が入る前のタグは載せない。
 */
import { cp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';

import { withNajimuIcon } from '../../apps/site/catalogIcon';
import { channelEnv, channels } from '../../apps/site/channels';
import { CATALOG_DIR } from '../../apps/site/meta';
import { withTrees } from './worktree';

const root = resolve(import.meta.dir, '../..');
const out = join(root, 'apps/site/.build/channels');
/** ビルドの出力。0.2.0-alpha.4 までのタグは、サイトを VitePress で作っていた */
const DISTS = ['apps/site/.build/dist', 'apps/site/.vitepress/dist'];

const git = Bun.$.cwd(root);

/** この仕組みでビルドできる版。タグ v<版> から */
async function buildableVersions(): Promise<string[]> {
  const listed = await git`git tag --list ${'v*'}`.text();
  const tags = listed.split('\n').filter((tag) => tag !== '');
  const checked = await Promise.all(
    tags.map(async (tag) => {
      const { exitCode } = await git`git cat-file -e ${`${tag}:apps/site/channels.ts`}`
        .quiet()
        .nothrow();
      return exitCode === 0 ? [tag.slice(1)] : [];
    }),
  );
  return checked.flat();
}

const plan = channels(await buildableVersions());

await rm(out, { recursive: true, force: true });
/** `index.html` のある、最初のもの */
async function firstBuilt(paths: readonly string[]): Promise<string | undefined> {
  const built = await Promise.all(paths.map((path) => Bun.file(join(path, 'index.html')).exists()));
  return paths.find((_, i) => built[i] === true);
}

await withTrees(async ({ at, env }) => {
  /* oxlint-disable no-await-in-loop -- 1 つずつ。どのビルドも同じ dist に書く */
  // oxlint-disable-next-line no-restricted-syntax -- 1 つずつ。どのビルドも同じ dist に書く
  for (const channel of plan) {
    console.log(`\n■ /${channel.path} ← ${channel.version ?? 'main'}`);
    const dir = channel.version === undefined ? root : await at(`v${channel.version}`);
    await Bun.$`bun scripts/site/site.ts`.cwd(dir).env({ ...env, ...channelEnv(channel, plan) });
    const dist = await firstBuilt(DISTS.map((path) => join(dir, path)));
    if (dist === undefined) throw new Error(`${dir}: サイトの出力が無い`);
    await cp(dist, join(out, channel.path), { recursive: true });
    if (channel.version !== undefined) {
      const catalog = Bun.file(join(out, channel.path, CATALOG_DIR, 'index.html'));
      await Bun.write(catalog, withNajimuIcon(await catalog.text()));
    }
  }
});
