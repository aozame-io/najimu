import { expect, test } from 'bun:test';

import { approvedPull, type Records } from '../../scripts/releaseApproval';

const pull = {
  number: 7,
  merged_at: '2026-12-30T00:00:00Z',
  merge_commit_sha: 'merged',
  head: { sha: 'head' },
};
const approval = { state: 'approved', environments: [{ name: 'release-approval' }] };

type Pulls = Awaited<ReturnType<Records['pulls']>>;
type Approvals = Awaited<ReturnType<Records['approvals']>>;

/** `merged` を main に入れた PR と、その最後の commit の実行 2 つ（2 つ目に承認の記録がある） */
const github = async (pulls: Pulls, approvals: Approvals) =>
  approvedPull('merged', {
    pulls: async (sha) => (sha === 'merged' ? pulls : []),
    runs: async (head) => (head === 'head' ? [1, 2] : []),
    approvals: async (run) => (run === 2 ? approvals : []),
  });

test('最後の commit で承認された PR なら通す', async () => {
  expect(await github([pull], [approval])).toBe(7);
});

test('承認が無い、却下された、別の環境の承認だけのときは通さない', async () => {
  expect(await github([pull], [])).toBeUndefined();
  expect(await github([pull], [{ ...approval, state: 'rejected' }])).toBeUndefined();
  expect(await github([pull], [{ ...approval, environments: [{ name: 'npm' }] }])).toBeUndefined();
});

test('その commit を main に入れた PR でなければ、承認されていても通さない', async () => {
  expect(await github([], [approval])).toBeUndefined();
  expect(await github([{ ...pull, merged_at: null }], [approval])).toBeUndefined();
  expect(await github([{ ...pull, merge_commit_sha: 'other' }], [approval])).toBeUndefined();
});
