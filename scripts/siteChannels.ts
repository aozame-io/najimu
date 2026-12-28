/**
 * 公開するサイトの全チャンネル（site/channels.ts）を site/.vitepress/channels に作る（`mise run site:channels`）。
 * GitHub Pages は 1 回のデプロイでサイト全体を置き換えるので、毎回全部をそろえる。
 *
 * 版のチャンネルは、そのタグの作業ツリーを別に作り、そのタグの scripts/site.ts でビルドする
 * （いまの main の道具で昔のソースを組み立てない）。site/channels.ts が入る前のタグは載せない。
 */
import { cp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';

import { channelEnv, channels } from '../site/channels';
import { withTrees } from './worktree';

const root = resolve(import.meta.dir, '..');
const out = join(root, 'site/.vitepress/channels');
const DIST = 'site/.vitepress/dist';

const git = Bun.$.cwd(root);

/** この仕組みでビルドできる版。タグ v<版> から */
async function buildableVersions(): Promise<string[]> {
  const listed = await git`git tag --list ${'v*'}`.text();
  const tags = listed.split('\n').filter((tag) => tag !== '');
  const checked = await Promise.all(
    tags.map(async (tag) => {
      const { exitCode } = await git`git cat-file -e ${`${tag}:site/channels.ts`}`
        .quiet()
        .nothrow();
      return exitCode === 0 ? [tag.slice(1)] : [];
    }),
  );
  return checked.flat();
}

const plan = channels(await buildableVersions());

await rm(out, { recursive: true, force: true });
await withTrees(async ({ at, env }) => {
  /* oxlint-disable no-await-in-loop -- 1 つずつ。どのビルドも同じ dist に書く */
  // oxlint-disable-next-line no-restricted-syntax -- 1 つずつ。どのビルドも同じ dist に書く
  for (const channel of plan) {
    console.log(`\n■ /${channel.path} ← ${channel.version ?? 'main'}`);
    const dir = channel.version === undefined ? root : await at(`v${channel.version}`);
    await Bun.$`bun scripts/site.ts`.cwd(dir).env({ ...env, ...channelEnv(channel, plan) });
    await cp(join(dir, DIST), join(out, channel.path), { recursive: true });
  }
});
