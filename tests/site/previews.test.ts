/** PR のプレビュー（apps/site/previews.ts）で、何をサイトに載せて PR に何を書くか */
import { describe, expect, test } from 'bun:test';

import {
  artifactName,
  CHANNELS,
  comment,
  MARK,
  MOST,
  newest,
  previewed,
  type Artifact,
} from '../../apps/site/previews';

const REPO = 'aozame-io/najimu';
const OWN = 1;
const FORK = 2;

const artifact = (
  id: number,
  { from = OWN, branch = 'main', ...rest }: Partial<Artifact> & { from?: number; branch?: string },
): Artifact => ({
  id,
  name: CHANNELS,
  expired: false,
  created_at: `2026-12-28T00:00:0${id}Z`,
  workflow_run: {
    repository_id: OWN,
    head_repository_id: from,
    head_branch: branch,
    head_sha: `sha${id}`,
  },
  ...rest,
});

describe('newest', () => {
  test('一番新しいものを選ぶ。期限切れと、名前の違うものは除く', () => {
    const all = [
      artifact(2, {}),
      artifact(3, {}),
      artifact(1, {}),
      artifact(4, { expired: true }),
      artifact(5, { name: 'other' }),
    ];
    expect(newest(all, CHANNELS)?.id).toBe(3);
  });

  test('フォークの実行が同じ名前で上げたものは使わない。main という名前のブランチでも', () => {
    expect(newest([artifact(1, {}), artifact(2, { from: FORK })], CHANNELS, 'main')?.id).toBe(1);
    expect(newest([artifact(2, { from: FORK })], CHANNELS, 'main')).toBeUndefined();
    expect(newest([artifact(2, { workflow_run: null })], CHANNELS)).toBeUndefined();
  });

  test('サイトは main の実行が作ったものだけ', () => {
    const all = [artifact(1, {}), artifact(2, { branch: 'claude/x' })];
    expect(newest(all, CHANNELS, 'main')?.id).toBe(1);
  });
});

describe('previewed', () => {
  const pull = (number: number, repo: string | null) => ({
    number,
    head: { repo: repo === null ? null : { full_name: repo } },
  });

  test('フォークからの PR と、フォークが消えた PR は載せない', () => {
    expect(previewed([pull(1, REPO), pull(2, 'someone/najimu'), pull(3, null)], REPO)).toEqual([1]);
  });

  test('多すぎるときは、新しい PR だけ', () => {
    const open = Array.from({ length: MOST + 3 }, (_, i) => pull(i + 1, REPO));
    const chosen = previewed(open, REPO);
    expect(chosen).toHaveLength(MOST);
    expect(chosen[0]).toBe(MOST + 3);
  });
});

describe('comment', () => {
  const preview = { pr: 80, artifact: 1, sha: 'abc123' };

  test('変わった見本の一覧と、2 つのカタログへつなぐ', () => {
    const body = comment(preview, { new: ['a'], modified: ['b', 'c'], affected: [] });
    expect(body.startsWith(MARK)).toBe(true);
    expect(body).toContain('https://aozame-io.github.io/najimu/pr/80/?path=/review/');
    expect(body).toContain('https://aozame-io.github.io/najimu/pr/80/before/');
    expect(body).toContain('新しい見本 1、変わったかもしれない見本 2、それを使う見本 0、ページ 0');
    expect(body).toContain('abc123');
  });

  test('変わったのがページだけでも、一覧へつなぐ', () => {
    const body = comment(preview, { new: [], modified: [], affected: [], docs: [{}] });
    expect(body).toContain('/pr/80/?path=/review/');
    expect(body).toContain('ページ 1');
  });

  test('変わった見本が無ければ、一覧へはつながない', () => {
    const body = comment(preview, { new: [], modified: [], affected: [] });
    expect(body).not.toContain('/review/');
    expect(body).toContain('https://aozame-io.github.io/najimu/pr/80/');
    expect(body).not.toContain('全部の見本に関わる');
  });

  test('一覧に並ばなくても、全部の見本に関わるファイルが変わっていれば知らせる', () => {
    const shared = ['apps/catalog/soroe.config.ts'];
    const body = comment(preview, { new: [], modified: [], affected: [], shared });
    expect(body).toContain('全部の見本に関わる');
    expect(body).toContain('`apps/catalog/soroe.config.ts`');
  });
});

test('artifact の名前は、ワークフローに書いたものと同じ', async () => {
  const read = (file: string) =>
    Bun.file(`${import.meta.dir}/../../.github/workflows/${file}`).text();
  expect(await read('site.yml')).toContain(`name: ${CHANNELS}\n`);
  expect(await read('preview.yml')).toContain(
    `name: ${artifactName(0).slice(0, -1)}\${{ github.event.pull_request.number }}\n`,
  );
});
