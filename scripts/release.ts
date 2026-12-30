/**
 * packages/* を同じ版でそろえて npm に出す（.github/workflows/release.yml。手順は docs/RELEASE.md）。
 * 版の元はルートの package.json の version。出すのは pack.ts のあるパッケージ全部で、変わっていなくても一緒に出す。
 *
 *   bun scripts/release.ts version <上げ方>   全部の version を一緒に上げる（mise run release:version）。
 *                                             上げ方は alpha / beta / rc / patch / minor / major / x.y.z / x.y.z-beta.N
 *   bun scripts/release.ts check              全部の version がルートと同じか確かめる（lint:deps）
 *   bun scripts/release.ts step <前の版>      前の版と npm に出ている版の次に出してよい版か確かめる（ci.yml）
 *   bun scripts/release.ts step-main          origin/main の版と比べて step する（lint:deps。npm を読めなければ飛ばす）
 *   bun scripts/release.ts published          今の版が npm に全部出ているか（yes / no。ci.yml）
 *   bun scripts/release.ts pack               出す形を dist/ に作り、出せる形か確かめる（mise run pack）
 *   bun scripts/release.ts tarballs           pack が作ったものを tarball にして release-tarballs/ に置く（npm を使う）
 *   bun scripts/release.ts plan               今の版が npm にまだ無いかを見る（GITHUB_OUTPUT に publish）
 *   bun scripts/release.ts approved           正式版なら、その版の PR を人が承認したか確かめる（gh を使う）
 *   bun scripts/release.ts publish            まだ出ていないパッケージの tarball を npm に出す（先に tarballs で作っておく）
 *   bun scripts/release.ts release            タグ v<版> と GitHub のリリースを作る（無ければ。gh を使う）
 *   bun scripts/release.ts register           npm に無い名前を作り、release.yml を信頼させる（人が手元で）
 *
 * publish と release は「npm やタグの今の状態」を見て足りない分だけを行うので、途中で落ちても続きからやり直せる。
 * 依存のパッケージは使わない（release.yml の version・publish・release ジョブは bun install をしない）。
 */
/* oxlint-disable no-await-in-loop, no-restricted-syntax -- パッケージは 1 つずつ順に作って出す（並べると、どこで落ちたか読めない） */
import { appendFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

import { approved } from './releaseApproval';
import { pack } from './releasePack';
import {
  annotate,
  mainVersion,
  manifest,
  packages,
  versioned,
  versionsOf,
} from './releasePackages';
import { register } from './releaseRegister';
import { checkedTarballs, makeTarballs } from './releaseTarballs';
import { allowedNext, distTag, nextVersion, previousOf, VERSION_RE } from './releaseVersion';

process.chdir(resolve(import.meta.dir, '..'));

type Published = {
  /** npm に名前がまだ無いパッケージ */
  unregistered: string[];
  /** どれかのパッケージで出ている版の全部 */
  versions: string[];
  /** 今の版がまだ出ていないパッケージ */
  missing: string[];
};

async function published(): Promise<Published> {
  const { version } = await manifest('.');
  const all = await packages();
  const names = all.map(({ pkg }) => pkg.name);
  const found = await Promise.all(names.map(versionsOf));
  return {
    unregistered: names.filter((_name, i) => found[i] === undefined),
    versions: [...new Set(found.flatMap((versions) => versions ?? []))],
    missing: names.filter((_name, i) => found[i]?.includes(version) !== true),
  };
}

async function check(): Promise<boolean> {
  const { version } = await manifest('.');
  if (!VERSION_RE.test(version)) {
    annotate(
      `version は x.y.z か x.y.z-(alpha|beta|rc).N の形にする（いま: ${version}）`,
      'package.json',
    );
    return false;
  }
  const dirs = await versioned();
  const found = await Promise.all(dirs.map(manifest));
  const wrong = dirs.filter((_dir, i) => found[i]?.version !== version);
  wrong.forEach((dir) => {
    annotate(
      `version をルートと同じ ${version} にする（mise run release:version で一緒に上がる）`,
      `${dir}/package.json`,
    );
  });
  return wrong.length === 0;
}

/** 今の版が、出ている版の次に出してよい版で、名前も全部 npm にあるか */
async function follows(
  known: readonly string[],
  unregistered: readonly string[],
): Promise<boolean> {
  const { version } = await manifest('.');
  if (!allowedNext(known, version)) {
    annotate(
      `${version} は出せない（数字が飛んでいるか、戻っているか、もう出ている）。mise run release:version -- <alpha|beta|rc|patch> で上げる`,
      'package.json',
    );
    return false;
  }
  // 途中まで出して止まらないように、出す前に確かめる
  if (unregistered.length === 0) return true;
  annotate(
    `${unregistered.join(' ')} がまだ npm に無い。先に人が mise run release:register を回す（docs/RELEASE.md）`,
  );
  return false;
}

async function step(prev: string | undefined): Promise<boolean> {
  const { version } = await manifest('.');
  if (version === prev) return true;
  const { versions, unregistered } = await published();
  // 前の版（main の版）は、マージされただけでまだ npm に無いことがある
  return follows(prev === undefined || prev === '' ? versions : [...versions, prev], unregistered);
}

async function stepMain(): Promise<boolean> {
  const base = await mainVersion();
  if (base === undefined) {
    console.log('origin/main に版が無いので、版の進み方は見ない');
    return true;
  }
  try {
    return await step(base);
  } catch (error) {
    // 手元の検査は npm に届かなくても通す。PR（ci.yml）と Release では落とす
    console.log(`版の進み方は見ない: ${String(error)}`);
    return true;
  }
}

async function isPublished(): Promise<boolean> {
  const { missing } = await published();
  console.log(missing.length === 0 ? 'yes' : 'no');
  return true;
}

async function bump(how: string | undefined): Promise<boolean> {
  const { version: current } = await manifest('.');
  // main の版は、マージされただけでまだ npm に無いことがあるので足す
  const { versions } = await published();
  const known = [...versions, (await mainVersion()) ?? current];
  const next = nextVersion(known, how ?? '');
  if (next === undefined) {
    console.error(
      `「${how ?? ''}」で上げられる版が無い。alpha / beta / rc / patch / minor / major / x.y.z のどれかを渡す（決まりは docs/RELEASE.md）`,
    );
    return false;
  }
  for (const dir of ['.', ...(await versioned())]) {
    const path = join(dir, 'package.json');
    const text = await Bun.file(path).text();
    // 書式を保つため、いちばん外側の version の行だけを書き換える
    await Bun.write(path, text.replace(/^(?<key> {2}"version": )"[^"]*"/mu, `$<key>"${next}"`));
  }
  // bun.lock も workspaces の版を持っている（CI は --frozen-lockfile で食い違いを落とす）
  await Bun.$`bun install`.quiet();
  console.log(`${current} → ${next}（package.json と bun.lock をコミットする）`);
  return check();
}

/** GitHub Actions の出力（GITHUB_OUTPUT・GITHUB_STEP_SUMMARY）に足す。手元では何もしない */
async function appendEnvFile(variable: string, text: string): Promise<void> {
  const file = process.env[variable];
  if (file !== undefined && file !== '') await appendFile(file, text);
}

/** 今の版を出してよいか。途中まで出て止まった版は、続きから出せるように通す */
async function mayPublish({ versions, unregistered }: Published): Promise<boolean> {
  const { version } = await manifest('.');
  return versions.includes(version) || follows(versions, unregistered);
}

async function plan(): Promise<boolean> {
  const state = await published();
  if (!(await check()) || !(await mayPublish(state))) return false;
  const { version } = await manifest('.');
  const fresh = !state.versions.includes(version);
  await appendEnvFile('GITHUB_OUTPUT', `publish=${String(fresh)}\n`);
  let line = `${version} は npm に全部出ている`;
  if (fresh) line = `${version} を npm に出す`;
  else if (state.missing.length > 0) {
    line = `${version} が ${state.missing.join(' ')} だけ npm に無い。落ちた Release の実行で Re-run failed jobs を押す`;
    console.log(`::warning::${line}`);
  }
  console.log(line);
  await appendEnvFile('GITHUB_STEP_SUMMARY', `${line}\n`);
  return true;
}

/** Trusted Publishing ができる npm か。ランナーに元からある古い npm だと、公開の途中で初めて落ちる */
async function isNpmReady(): Promise<boolean> {
  const said = await Bun.$`npm --version`.text();
  const version = said.trim();
  if (Bun.semver.satisfies(version, '>=11.5.1')) return true;
  annotate(
    `npm ${version} では公開できない（Trusted Publishing は 11.5.1 以上）。何も出していない`,
  );
  return false;
}

async function publish(): Promise<boolean> {
  if (!(await isNpmReady())) return false;
  // 公開の直前にもう一度確かめる（だめなら、どれも出さない）
  const state = await published();
  if (!(await check()) || !(await mayPublish(state))) return false;
  const order = await checkedTarballs();
  if (order === undefined) return false;
  // 来歴の証明（どのコミット・どのワークフローから作ったか）。npm は非公開リポジトリからのものを受け付けず、
  // 付けると公開ごと落ちるので、公開リポジトリのときだけ付ける（REPO_PRIVATE は release.yml が渡す）
  const provenance = process.env['REPO_PRIVATE'] === 'false' ? ['--provenance'] : [];
  const { version } = await manifest('.');
  for (const { name, tarball } of order) {
    if (!state.missing.includes(name)) {
      console.log(`${name}@${version} は公開済み`);
      continue;
    }
    await Bun.$`npm publish ${tarball} --access public --ignore-scripts --tag ${distTag(version)} ${provenance}`;
  }
  return true;
}

/** 出した版が npm に見えるまで待つ（出した直後は、数分 404 が返る）。待っても見えなかったものを返す */
async function waitForRegistry(): Promise<string[]> {
  const seconds = 15;
  for (let left = 40; ; left -= 1) {
    const { missing } = await published();
    if (missing.length === 0 || left === 0) return missing;
    console.log(`${missing.join(' ')} はまだ npm に見えない。${String(seconds)} 秒待つ`);
    await Bun.sleep(seconds * 1000);
  }
}

async function createRelease(): Promise<boolean> {
  const { version } = await manifest('.');
  const tag = `v${version}`;
  const missing = await waitForRegistry();
  if (missing.length > 0) {
    annotate(
      `${missing.join(' ')} が npm に見えないので、${tag} のリリースは作らない（見えたら Re-run failed jobs を押す）`,
    );
    return false;
  }
  const view = await Bun.$`gh release view ${tag}`.quiet().nothrow();
  if (view.exitCode === 0) {
    console.log(`${tag} のリリースはもうある`);
    return true;
  }
  const flags = version.includes('-') ? ['--prerelease'] : [];
  const { versions } = await published();
  const prev = previousOf(versions, version);
  const since = prev === undefined ? [] : ['--notes-start-tag', `v${prev}`];
  // タグを打つのは、CI が通って公開した commit（main の先頭とは違うことがある）
  const sha = process.env['RELEASE_SHA'] ?? '';
  if (sha === '') throw new Error('RELEASE_SHA が要る');
  await Bun.$`gh release create ${tag} --target ${sha} --title ${tag} --generate-notes ${since} ${flags}`;
  return true;
}

const commands: Record<string, ((arg: string | undefined) => Promise<boolean>) | undefined> = {
  version: bump,
  check,
  step,
  'step-main': stepMain,
  published: isPublished,
  pack,
  tarballs: makeTarballs,
  plan,
  approved,
  publish,
  release: createRelease,
  register,
};

const [command = '', arg] = process.argv.slice(2);
const run = commands[command];
if (run === undefined) {
  console.error(`使い方: bun scripts/release.ts <${Object.keys(commands).join('|')}>`);
  process.exitCode = 2;
} else {
  process.exitCode = (await run(arg)) ? 0 : 1;
}
