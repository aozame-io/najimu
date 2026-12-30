/**
 * npm に出す tarball を作り、出す前に確かめる（scripts/release.ts から使う）。
 *
 * 依存とビルドのコードを動かすジョブには公開の権限（id-token）を渡さず、公開するジョブには tarball だけを渡す（release.yml）。
 * 公開するジョブは、tarball の package.json を、自分で取り出したソースの package.json と比べる。ほかのファイルの中身までは
 * 比べられない（作り直すには、依存とビルドを動かすことになる）。
 */
import { mkdir, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';

import { packed } from './releasePack';
import { annotate, isRecord, packages, publishOrder, stringEntries } from './releasePackages';

/** tarball を置くフォルダ（release.yml はここを成果物として渡す） */
const TARBALLS = 'release-tarballs';

/** pack.ts がソースのまま写す項目 */
const COPIED = ['name', 'version', 'license', 'type', 'homepage', 'bugs', 'repository'];
/** ほかに書いてよい項目。`scripts` のように、入れただけで動くものは書かせない */
const ALLOWED = new Set([
  ...COPIED,
  'description',
  'keywords',
  'files',
  'exports',
  'imports',
  'bin',
  'engines',
  'sideEffects',
  'publishConfig',
  'dependencies',
  'peerDependencies',
  'peerDependenciesMeta',
]);

type Json = Record<string, unknown>;

/** npm pack が付けるファイル名（@najimu/ui の 0.2.0 → najimu-ui-0.2.0.tgz） */
export function tarballName(name: string, version: string): string {
  return `${name.replace(/^@/u, '').replaceAll('/', '-')}-${version}.tgz`;
}

/** 使う側に求める範囲は、ソースの devDependencies の版か、その先頭の数字から（scripts/library/manifest.ts の since） */
function isPeer(range: string, tested: string | undefined): boolean {
  return tested !== undefined && [`>=${tested}`, `>=${tested.split('.')[0] ?? ''}`].includes(range);
}

/** tarball の package.json（`made`）のうち、ソースの package.json（`source`）からは作られないはずの項目 */
export function strangeFields(source: Json, made: Json): string[] {
  const version = String(source['version']);
  const dependencies = Object.fromEntries(
    Object.entries(stringEntries(source['dependencies'])).map(([name, given]) => [
      name,
      name.startsWith('@najimu/') ? version : given,
    ]),
  );
  const tested = stringEntries(source['devDependencies']);
  const isSame: Record<string, () => boolean> = {
    ...Object.fromEntries(
      COPIED.map((key) => [key, () => Bun.deepEquals(source[key], made[key], true)]),
    ),
    publishConfig: () => Bun.deepEquals(made['publishConfig'], { access: 'public' }, true),
    dependencies: () => Bun.deepEquals(made['dependencies'] ?? {}, dependencies, true),
    peerDependencies: () =>
      Object.entries(made['peerDependencies'] ?? {}).every(
        ([name, range]) => typeof range === 'string' && isPeer(range, tested[name]),
      ),
  };
  return [...new Set([...Object.keys(made), ...Object.keys(isSame)])].filter(
    (key) => !ALLOWED.has(key) || isSame[key]?.() === false,
  );
}

/** pack.ts が dist/ に作ったものを、npm で tarball にする */
export async function makeTarballs(): Promise<boolean> {
  const order = await packed();
  if (order === undefined) return false;
  await rm(TARBALLS, { recursive: true, force: true });
  await mkdir(TARBALLS);
  const to = resolve(TARBALLS);
  await Promise.all(
    order.map(({ output }) =>
      Bun.$`npm pack --ignore-scripts --silent --pack-destination ${to}`.cwd(output).quiet(),
    ),
  );
  // 出すときに初めて落ちないように、ここでも見る
  return (await checkedTarballs()) !== undefined;
}

/** 出してよい tarball を、出す順（頼られる側が先）に並べる。1 つでもだめなら undefined */
export async function checkedTarballs(): Promise<{ name: string; tarball: string }[] | undefined> {
  const all = await packages();
  const checked = await Promise.all(
    all.map(async ({ source, pkg }) => {
      const tarball = resolve(TARBALLS, tarballName(pkg.name, pkg.version));
      if (!(await Bun.file(tarball).exists()))
        return { name: pkg.name, tarball, needs: [], problem: `${tarball} が無い` };
      const [own, made] = await Promise.all<unknown>([
        Bun.file(join(source, 'package.json')).json(),
        Bun.$`tar -xzOf ${tarball} package/package.json`.quiet().json(),
      ]);
      const strange = isRecord(own) && isRecord(made) ? strangeFields(own, made) : ['package.json'];
      return {
        name: pkg.name,
        tarball,
        needs: isRecord(made) ? Object.keys(stringEntries(made['dependencies'])) : [],
        problem:
          strange.length > 0
            ? `tarball の ${strange.join('・')} が、ソースの package.json と合わない`
            : undefined,
      };
    }),
  );
  const wrong = checked.filter(({ problem }) => problem !== undefined);
  wrong.forEach(({ name, problem }) => {
    annotate(`${name}: ${problem ?? ''}`);
  });
  if (wrong.length > 0) return undefined;
  return publishOrder(new Map(checked.map(({ name, needs }) => [name, needs]))).flatMap((name) =>
    checked.filter((one) => one.name === name),
  );
}
