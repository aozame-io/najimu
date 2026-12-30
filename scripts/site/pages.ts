/**
 * GitHub Pages に出すものをそろえる（.github/workflows/site.yml の deploy）。
 *
 *   bun scripts/site/pages.ts assemble   サイトの全チャンネルと、開いている PR のプレビューを apps/site/.build/pages に置く
 *   bun scripts/site/pages.ts comment    置いたプレビューの場所を、それぞれの PR にコメントで書く（出した後に）
 *
 * Pages は 1 回のデプロイで全体が入れ替わる。サイトとプレビューのどちらが新しくなっても、もう片方は前に作ったもの
 * （artifact）を使って全部をそろえる。サイトが取れなければ落ちて、公開中のものが残る。プレビューは取れた分だけ載せる。
 *
 * PR から来たものは、ファイルとして置くだけで動かさない。依存のパッケージは使わない（deploy は bun install をしない）。
 */
import { mkdir, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';

import { PREVIEWS_DIR } from '../../apps/site/meta';
import {
  artifactName,
  CHANNELS,
  comment,
  MARK,
  newest,
  previewed,
  type Artifact,
  type Preview,
  type PullRequest,
  type Review,
} from '../../apps/site/previews';

const root = resolve(import.meta.dir, '../..');
const out = join(root, 'apps/site/.build/pages');
/** 載せたプレビュー。comment が読む */
const LIST = join(root, 'apps/site/.build/previews.json');

const { GITHUB_REPOSITORY: repository = 'aozame-io/najimu', SITE_RUN: siteRun = '' } = process.env;
const api = `repos/${repository}`;

async function read<T>(path: string): Promise<T> {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- 形は GitHub の API の決まり
  return (await Bun.$`gh api ${`${api}/${path}`}`.json()) as T;
}

async function artifacts(name: string, from = 'actions'): Promise<Artifact[]> {
  const listed = await read<{ artifacts: Artifact[] }>(
    `${from}/artifacts?per_page=100&name=${name}`,
  );
  return listed.artifacts;
}

/** artifact の中身を `dir` に広げる */
async function unpack(id: number, dir: string): Promise<void> {
  const zip = `${dir}.zip`;
  await mkdir(dir, { recursive: true });
  await Bun.write(zip, await Bun.$`gh api ${`${api}/actions/artifacts/${id}/zip`}`.arrayBuffer());
  await Bun.$`unzip -q ${zip} -d ${dir}`;
  await rm(zip);
}

async function addPreview(pr: number): Promise<Preview[]> {
  const artifact = newest(await artifacts(artifactName(pr)), artifactName(pr));
  if (artifact === undefined) return [];
  const dir = join(out, PREVIEWS_DIR, String(pr));
  try {
    await unpack(artifact.id, dir);
  } catch (error) {
    console.warn(`::warning::PR ${pr} のプレビューを取れなかったので載せない: ${String(error)}`);
    await Promise.all(
      [dir, `${dir}.zip`].map((path) => rm(path, { recursive: true, force: true })),
    );
    return [];
  }
  console.log(`/${PREVIEWS_DIR}/${pr}/ ← ${artifact.workflow_run?.head_sha ?? ''}`);
  return [{ pr, artifact: artifact.id, sha: artifact.workflow_run?.head_sha ?? '' }];
}

async function assemble(): Promise<void> {
  // サイトを作った実行では、必ずその実行のものを出す
  const from = siteRun === '' ? 'actions' : `actions/runs/${siteRun}`;
  const channels = newest(await artifacts(CHANNELS, from), CHANNELS, 'main');
  if (channels === undefined)
    throw new Error(`main のサイト（${CHANNELS}）が無い。Site を main で動かす`);
  await rm(out, { recursive: true, force: true });
  await unpack(channels.id, out);
  const open = await read<PullRequest[]>('pulls?state=open&per_page=100');
  const added = await Promise.all(previewed(open, repository).map(addPreview));
  await Bun.write(LIST, JSON.stringify(added.flat()));
}

type Comment = { id: number; body: string; user: { login: string } | null };

/** 自分のコメントがあれば書き直し、無ければ足す。変わらなければ触らない */
async function tell(preview: Preview): Promise<void> {
  const folder = join(out, PREVIEWS_DIR, String(preview.pr));
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- soroe build --review が書いたもの
  const review = (await Bun.file(join(folder, 'review.json')).json()) as Review;
  const body = comment(preview, review);
  const written = await read<Comment[]>(`issues/${preview.pr}/comments?per_page=100`);
  const mine = written.find(
    ({ body: text, user }) => user?.login === 'github-actions[bot]' && text.startsWith(MARK),
  );
  if (mine?.body === body) return;
  await (mine === undefined
    ? Bun.$`gh api ${`${api}/issues/${preview.pr}/comments`} -f body=${body}`.quiet()
    : Bun.$`gh api -X PATCH ${`${api}/issues/comments/${mine.id}`} -f body=${body}`.quiet());
}

const [command] = process.argv.slice(2);
if (command === 'assemble') await assemble();
else if (command === 'comment') {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- assemble が書いたもの
  await Promise.all(((await Bun.file(LIST).json()) as Preview[]).map(tell));
} else throw new Error('assemble か comment を渡す');
