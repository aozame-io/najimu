/**
 * main のルールセットの必須チェックは「マージしてよいか」（.github/workflows/ci.yml の mergeable）の 1 つだけ。
 * GitHub はスキップを通った扱いにするので、ほかのジョブが落ちたら自分で落ちないといけない。
 * GitHub が渡しうる結果で、そのスクリプトを動かして確かめる。
 */
import { expect, test } from 'bun:test';
import { join } from 'node:path';

type Job = {
  name: string;
  if?: string;
  needs?: string | string[];
  steps: { run: string; env: Record<string, string> }[];
};

const file = join(import.meta.dir, '../../.github/workflows/ci.yml');
const { jobs } = Bun.YAML.parse(await Bun.file(file).text()) as { jobs: Record<string, Job> };
const step = jobs['mergeable']?.steps[0];
const table = step?.env['JOBS'] ?? '';

/** ふつうの PR の結果 */
const PASSED: Record<string, string> = {
  'needs.version.outputs.release': 'false',
  ...Object.fromEntries(
    ['check', 'examples', 'e2e', 'version'].map((job) => [`needs.${job}.result`, 'success']),
  ),
  'needs.approval.result': 'skipped',
};

/** GitHub と同じように表の式を埋めて動かした、スクリプトの終了コード */
async function verdict(changed: Record<string, string> = {}): Promise<number> {
  const values = { ...PASSED, ...changed };
  const filled = table.replaceAll(
    /\$\{\{ (?<value>\S+)(?: == '(?<is>\w+)')? \}\}/gu,
    (...found) => {
      const { value, is } = found.at(-1) as { value: string; is?: string };
      const actual = values[value] ?? '';
      return is === undefined ? actual : String(actual === is);
    },
  );
  expect(filled).not.toContain('${{');
  const run = Bun.spawn(['bash', '-e', '-c', step?.run ?? 'exit 99'], {
    env: { ...process.env, JOBS: filled },
    stdout: 'ignore',
    stderr: 'ignore',
  });
  return run.exited;
}

const release = { 'needs.version.outputs.release': 'true' };

test('全部のジョブを待ち、表に 1 行ずつある', () => {
  const others = Object.keys(jobs)
    .filter((job) => job !== 'mergeable')
    .toSorted();
  expect([jobs['mergeable']?.needs ?? []].flat().toSorted()).toEqual(others);
  const lines = table.trim().split('\n');
  expect(lines.map((line) => line.split(' ')[0] ?? '').toSorted()).toEqual(others);
  lines.forEach((line) => {
    expect(line).toContain(`needs.${line.split(' ')[0]}.result`);
  });
  // always() が無いと、前が落ちたときに飛ばされ、スキップは通った扱いになる
  expect(jobs['mergeable']?.if).toContain('always()');
});

test('ふつうの PR は通る', async () => {
  expect(await verdict()).toBe(0);
});

test('落ちた・取り消されたジョブが 1 つでもあれば止める', async () => {
  const names = Object.keys(PASSED).filter((name) => name.endsWith('.result'));
  const codes = await Promise.all(
    names.flatMap((name) =>
      ['failure', 'cancelled', ''].map((result) => verdict({ [name]: result })),
    ),
  );
  expect(codes).toEqual(codes.map(() => 1));
});

test('訳の無いスキップは止める', async () => {
  const names = Object.keys(PASSED).filter(
    (name) => name.endsWith('.result') && name !== 'needs.approval.result',
  );
  const codes = await Promise.all(names.map((name) => verdict({ [name]: 'skipped' })));
  expect(codes).toEqual(codes.map(() => 1));
});

test('正式版は、承認されたときだけ通る', async () => {
  expect(await verdict({ ...release, 'needs.approval.result': 'success' })).toBe(0);
  // 却下、承認を求めていない（RELEASE_APPROVAL が無い）、待っている間の取り消し
  const stopped = await Promise.all(
    ['failure', 'skipped', 'cancelled'].map((result) =>
      verdict({ ...release, 'needs.approval.result': result }),
    ),
  );
  expect(stopped).toEqual([1, 1, 1]);
});

test('版の検査が落ちて承認がスキップされても、通さない', async () => {
  expect(
    await verdict({ 'needs.version.result': 'failure', 'needs.version.outputs.release': '' }),
  ).toBe(1);
});
