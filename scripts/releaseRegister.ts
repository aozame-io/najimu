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

/**
 * Trusted Publishing では新しい名前を作れず、信頼の設定は npm にある名前にしか掛けられない。
 * なので、最初の 1 回だけ、人が中身の無い版で名前を作ってから信頼を設定する。もう一度回すと、残りだけを行う。
 */
export async function register(): Promise<boolean> {
  if (process.env['CI'] !== undefined) throw new Error('人が手元で回す');
  const failed: string[] = [];
  for (const { pkg } of await packages()) {
    const versions = await versionsOf(pkg.name);
    // 本物の版が出ているなら、信頼の設定も済んでいる
    if (versions?.some((version) => VERSION_RE.test(version)) === true) continue;
    console.log(`\n== ${pkg.name}`);
    if (versions === undefined) {
      const dir = await mkdtemp(join(tmpdir(), 'najimu-name-'));
      const { name, license } = pkg;
      await Bun.write(
        join(dir, 'package.json'),
        JSON.stringify({ name, version: '0.0.0-placeholder.0', license }),
      );
      const made = await npm(['publish', dir, '--access', 'public', '--tag', 'latest']);
      await rm(dir, { recursive: true, force: true });
      if (!made) {
        failed.push(`${name}（名前）`);
        continue;
      }
    }
    // npm の勧めに従って間を空ける（続けて呼ぶと回数の制限に当たる）
    await Bun.sleep(2000);
    const trust = ['--repo', 'aozame-io/najimu', '--file', 'release.yml', '--env', 'npm'];
    if (!(await npm(['trust', 'github', pkg.name, ...trust, '--allow-publish', '--yes'])))
      failed.push(`${pkg.name}（信頼の設定）`);
  }
  if (failed.length > 0) console.error(`\nできなかったもの: ${failed.join(' ')}`);
  return failed.length === 0;
}
