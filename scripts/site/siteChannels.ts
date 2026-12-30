/**
 * 公開するサイトの全チャンネル（apps/site/channels.ts）を apps/site/.build/channels に作る（`mise run site:channels`）。
 * GitHub Pages は 1 回のデプロイでサイト全体を置き換えるので、毎回全部をそろえる。
 *
 * 版のチャンネルは、そのタグの作業ツリーを別に作り、そのタグの site.ts でビルドする
 * （いまの main の道具で昔のソースを組み立てない）。apps/site/channels.ts が入る前のタグは載せない。
 */
import { cp, rm } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';

import { withNajimuIcon } from '../../apps/site/catalogIcon';
import { channelEnv, channels } from '../../apps/site/channels';
import { CATALOG_DIR } from '../../apps/site/meta';
import { withTrees } from './worktree';

const root = resolve(import.meta.dir, '../..');
const out = join(root, 'apps/site/.build/channels');
/** ビルドの出力。0.2.0-alpha.4 までのタグは、サイトを VitePress で作っていた */
const DISTS = ['apps/site/.build/dist', 'site/.build/dist', 'site/.vitepress/dist'];

/** サイトを作るスクリプト。0.2.1-alpha.1 までのタグは、scripts/ のすぐ下にある */
const SCRIPTS = ['scripts/site/site.ts', 'scripts/site.ts'];
/** ある版のチャンネルから開くソースは、その版のもの。main のものは、後で動いたり消えたりする */
const SOURCES = /(?<=github\.com\/aozame-io\/najimu\/(?:tree|blob)\/)main(?=\/)/gu;

const git = Bun.$.cwd(root);

/** 今の場所と、0.2.1-alpha.1 までの場所 */
const CHANNELS = ['apps/site/channels.ts', 'site/channels.ts'];

/** この仕組みでビルドできる版。タグ v<版> から */
async function buildableVersions(): Promise<string[]> {
  const listed = await git`git tag --list ${'v*'}`.text();
  const tags = listed.split('\n').filter((tag) => tag !== '');
  const checked = await Promise.all(
    tags.map(async (tag) => {
      const found = await git`git ls-tree --name-only ${tag} ${CHANNELS}`.text();
      return found === '' ? [] : [tag.slice(1)];
    }),
  );
  return checked.flat();
}

const plan = channels(await buildableVersions());

await rm(out, { recursive: true, force: true });
/** ある、最初のもの */
async function firstWith(paths: readonly string[]): Promise<string | undefined> {
  const there = await Promise.all(paths.map((path) => Bun.file(path).exists()));
  return paths.find((_, i) => there[i] === true);
}

/** 版のチャンネルのページと、Markdown の写しのリンクを、その版のタグに向ける */
async function linkToTag(folder: string, version: string): Promise<void> {
  const files = await Array.fromAsync(new Bun.Glob('**/*.{html,md,txt}').scan({ cwd: folder }));
  await Promise.all(
    files.map(async (file) => {
      const path = join(folder, file);
      const text = await Bun.file(path).text();
      const linked = text.replaceAll(SOURCES, `v${version}`);
      if (linked !== text) await Bun.write(path, linked);
    }),
  );
}

await withTrees(async ({ at, env }) => {
  /* oxlint-disable no-await-in-loop -- 1 つずつ。どのビルドも同じ dist に書く */
  // oxlint-disable-next-line no-restricted-syntax -- 1 つずつ。どのビルドも同じ dist に書く
  for (const channel of plan) {
    console.log(`\n■ /${channel.path} ← ${channel.version ?? 'main'}`);
    const dir = channel.version === undefined ? root : await at(`v${channel.version}`);
    const script = (await firstWith(SCRIPTS.map((path) => join(dir, path)))) ?? '';
    await Bun.$`bun ${script}`.cwd(dir).env({ ...env, ...channelEnv(channel, plan) });
    const index = await firstWith(DISTS.map((path) => join(dir, path, 'index.html')));
    if (index === undefined) throw new Error(`${dir}: サイトの出力が無い`);
    await cp(dirname(index), join(out, channel.path), { recursive: true });
    if (channel.version !== undefined) {
      await linkToTag(join(out, channel.path), channel.version);
      const catalog = Bun.file(join(out, channel.path, CATALOG_DIR, 'index.html'));
      await Bun.write(catalog, withNajimuIcon(await catalog.text()));
    }
  }
});
