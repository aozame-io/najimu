/**
 * 正式版を npm に出す前に、その版の PR を人が承認したかを GitHub の記録で確かめる（scripts/release.ts から使う）。
 *
 * PR の側の「リリースの承認」と「マージしてよいか」（ci.yml）は、リポジトリの設定（ルールセット・環境・変数）が外れたり、
 * PR が ci.yml を書き換えたりすると、止まらずに通る。出したものは取り消せないので、出す側でも見る。
 */
import { annotate, manifest } from './releasePackages';

type Pull = {
  number: number;
  merged_at: string | null;
  merge_commit_sha: string | null;
  head: { sha: string };
};
type Approval = { state: string; environments: { name: string }[] };

/** GitHub の記録の読み方 */
export type Records = {
  /** その commit に関わる PR */
  pulls: (sha: string) => Promise<Pull[]>;
  /** PR のその commit で動いた実行の番号 */
  runs: (head: string) => Promise<number[]>;
  /** その実行の、環境の承認と却下 */
  approvals: (run: number) => Promise<Approval[]>;
};

/** 正式版の PR のマージを承認する環境（ci.yml の approval） */
const ENVIRONMENT = 'release-approval';

/** `sha` を main に入れた PR が、最後の commit で承認されていれば、その番号。無ければ undefined */
export async function approvedPull(sha: string, github: Records): Promise<number | undefined> {
  const pulls = await github.pulls(sha);
  const pull = pulls.find((p) => p.merged_at !== null && p.merge_commit_sha === sha);
  if (pull === undefined) return undefined;
  const runs = await github.runs(pull.head.sha);
  const approvals = await Promise.all(runs.map(github.approvals));
  const isApproved = approvals
    .flat()
    .some((a) => a.state === 'approved' && a.environments.some(({ name }) => name === ENVIRONMENT));
  return isApproved ? pull.number : undefined;
}

/* oxlint-disable typescript/no-unsafe-assignment -- GitHub の返事の形は決まっている。違う形なら、承認が見つからずに止まる */
/** gh で読む（GH_TOKEN が要る） */
export function recordsOf(repo: string): Records {
  const at = `repos/${repo}`;
  return {
    pulls: async (sha) => {
      const pulls: Pull[] = await Bun.$`gh api ${`${at}/commits/${sha}/pulls`}`.json();
      return pulls;
    },
    runs: async (head) => {
      const path = `${at}/actions/runs?head_sha=${head}&event=pull_request&per_page=100`;
      const runs: number[] = await Bun.$`gh api ${path} --jq ${'[.workflow_runs[].id]'}`.json();
      return runs;
    },
    approvals: async (run) => {
      const path = `${at}/actions/runs/${String(run)}/approvals`;
      const approvals: Approval[] = await Bun.$`gh api ${path}`.json();
      return approvals;
    },
  };
}
/* oxlint-enable typescript/no-unsafe-assignment */

/** 正式版なら、RELEASE_SHA を main に入れた PR を人が承認したか。試し版は承認が要らない */
export async function approved(): Promise<boolean> {
  const { version } = await manifest('.');
  if (version.includes('-')) {
    console.log(`${version} は試し版なので、承認は要らない`);
    return true;
  }
  const sha = process.env['RELEASE_SHA'] ?? '';
  const repo = process.env['GH_REPO'] ?? '';
  if (sha === '' || repo === '') throw new Error('RELEASE_SHA と GH_REPO が要る');
  const pull = await approvedPull(sha, recordsOf(repo));
  if (pull === undefined) {
    annotate(
      `${version} は正式版なのに、${sha} を main に入れた PR に「リリースの承認」の記録が無い。何も出していない（docs/RELEASE.md の「うまくいかないとき」）`,
    );
    return false;
  }
  console.log(`${version} は PR #${String(pull)} で承認されている`);
  return true;
}
