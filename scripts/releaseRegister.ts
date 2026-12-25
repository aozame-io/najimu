/** npm に名前を作り、release.yml からの公開を信頼させる（scripts/release.ts から使う） */
/* oxlint-disable no-await-in-loop, no-restricted-syntax -- npm は 1 つずつ順に動かす（承認の画面が重ならないように） */
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { packages, versionsOf } from './releasePackages';
import { VERSION_RE } from './releaseVersion';

/** npm の認証はブラウザーで行うので、画面をそのまま渡して動かす */
async function npm(args: string[]): Promise<boolean> {
  const child = Bun.spawn(['npm', ...args], { stdio: ['inherit', 'inherit', 'inherit'] });
  return (await child.exited) === 0;
}

/** 済んだことの控え（パッケージの名前 → 済んだ時刻）。npm に見えるまでの数分の間に打ち直しても、続きから進める */
const NOTES = 'node_modules/.cache/najimu-register.json';
/** 信頼の設定は、2 日のうちに 1 回公開しないと失効する */
const EXPIRY = 2 * 24 * 60 * 60 * 1000;

type Step = 'named' | 'trusted';

async function recall(): Promise<Map<string, number>> {
  const file = Bun.file(NOTES);
  if (!(await file.exists())) return new Map();
  const notes: unknown = await file.json();
  return new Map(
    Object.entries(notes ?? {}).filter((e): e is [string, number] => typeof e[1] === 'number'),
  );
}

/** 失効していない控えがあるか */
const isDone = (notes: ReadonlyMap<string, number>, step: Step, name: string): boolean =>
  Date.now() - (notes.get(`${step} ${name}`) ?? 0) < EXPIRY;

async function note(notes: Map<string, number>, step: Step, name: string): Promise<void> {
  notes.set(`${step} ${name}`, Date.now());
  await Bun.write(NOTES, JSON.stringify(Object.fromEntries(notes)));
}

/** 中身の無い版で名前を作る */
async function makeName(name: string, license: string | undefined): Promise<boolean> {
  const dir = await mkdtemp(join(tmpdir(), 'najimu-name-'));
  await Bun.write(
    join(dir, 'package.json'),
    JSON.stringify({ name, version: '0.0.0-placeholder.0', license }),
  );
  const made = await npm(['publish', dir, '--access', 'public', '--tag', 'latest']);
  await rm(dir, { recursive: true, force: true });
  return made;
}

/** release.yml が環境 npm で動いたときだけ公開してよい、と設定する */
async function trust(name: string): Promise<boolean> {
  // npm の勧めに従って間を空ける（続けて呼ぶと回数の制限に当たる）
  await Bun.sleep(2000);
  const by = ['--repo', 'aozame-io/najimu', '--file', 'release.yml', '--env', 'npm'];
  return npm(['trust', 'github', name, ...by, '--allow-publish', '--yes']);
}

/**
 * Trusted Publishing では新しい名前を作れず、信頼の設定は npm にある名前にしか掛けられない。
 * なので、最初の 1 回だけ、人が中身の無い版で名前を作ってから信頼を設定する。途中で止まっても、打ち直せば続きから進む。
 */
export async function register(): Promise<boolean> {
  if (process.env['CI'] !== undefined) throw new Error('人が手元で回す');
  const all = await packages();
  const versions = await Promise.all(all.map(({ pkg }) => versionsOf(pkg.name)));
  // 本物の版が出ているなら、どちらも済んでいる
  const left = all.filter((_, i) => versions[i]?.some((v) => VERSION_RE.test(v)) !== true);
  const notes = await recall();
  const names = all.filter(
    ({ pkg }, i) => versions[i] === undefined && !isDone(notes, 'named', pkg.name),
  );
  const trusts = left.filter(({ pkg }) => !isDone(notes, 'trusted', pkg.name));
  console.log(
    `名前を作る: ${String(names.length)} 個、信頼を設定する: ${String(trusts.length)} 個`,
  );
  if (names.length + trusts.length === 0) return true;
  console.log(
    'ブラウザーの承認では「5 分間は聞かない」にチェックを入れる（入れないと毎回聞かれる）',
  );

  const who = await Bun.$`npm whoami`.quiet().nothrow();
  if (who.exitCode !== 0 && !(await npm(['login']))) return false;

  for (const [i, { pkg }] of names.entries()) {
    console.log(`\n== 名前 ${String(i + 1)}/${String(names.length)} ${pkg.name}`);
    if (!(await makeName(pkg.name, pkg.license))) {
      console.error('\n止まった。原因を直して同じコマンドを打つと、続きから進む');
      return false;
    }
    await note(notes, 'named', pkg.name);
  }
  const failed: string[] = [];
  for (const [i, { pkg }] of trusts.entries()) {
    console.log(`\n== 信頼 ${String(i + 1)}/${String(trusts.length)} ${pkg.name}`);
    if (await trust(pkg.name)) await note(notes, 'trusted', pkg.name);
    else failed.push(pkg.name);
  }
  if (failed.length === 0) {
    console.log('\n全部できた。2 日以内に公開する（過ぎると信頼の設定が失効する）');
    return true;
  }
  console.error(
    `\n信頼を設定できなかった: ${failed.join(' ')}\n同じコマンドを打つと、残りだけを行う`,
  );
  return false;
}
