/**
 * PR ごとのカタログのプレビュー。GitHub の API の答えから、サイトに載せるものと PR に書くコメントを決める。
 * 読み書きは scripts/site/pages.ts がする。
 */
import { PREVIEWS_DIR, SITE } from './meta';

/** actions/upload-artifact で上げたもの（API の答えのうち、使う所だけ） */
export type Artifact = {
  id: number;
  name: string;
  expired: boolean;
  created_at: string;
  workflow_run: {
    repository_id: number;
    head_repository_id: number;
    head_branch: string;
    head_sha: string;
  } | null;
};

export type PullRequest = {
  number: number;
  head: { repo: { full_name: string } | null };
};

/** 載せるプレビュー */
export type Preview = { pr: number; artifact: number; sha: string };

/** サイトの全チャンネルを入れた artifact。site.yml の build が上げる */
export const CHANNELS = 'site-channels';

/** 1 つで 40 MB ほど。GitHub Pages は全部で 1 GB まで */
export const MOST = 12;

/** その PR のプレビューの artifact。preview.yml が同じ名前で上げる */
export const artifactName = (pr: number): string => `catalog-preview-${pr}`;

/**
 * 使える artifact のうち一番新しいもの。フォークの PR も同じ名前で上げられるので、このリポジトリの
 * ブランチの実行が上げたものだけを使う。
 */
export function newest(
  artifacts: readonly Artifact[],
  name: string,
  branch?: string,
): Artifact | undefined {
  return artifacts
    .filter(
      ({ name: given, expired, workflow_run: run }) =>
        given === name &&
        !expired &&
        run !== null &&
        run.head_repository_id === run.repository_id &&
        (branch === undefined || run.head_branch === branch),
    )
    .toSorted((a, b) => b.created_at.localeCompare(a.created_at))[0];
}

/** プレビューを載せる PR。フォークからのものは除き、多すぎるときは新しいほうから */
export const previewed = (open: readonly PullRequest[], repository: string): number[] =>
  open
    .filter(({ head }) => head.repo?.full_name === repository)
    .map(({ number }) => number)
    .toSorted((a, b) => b - a)
    .slice(0, MOST);

/** Soroe が書く review.json のうち、使う所だけ */
export type Review = {
  new: string[];
  modified: string[];
  affected: string[];
  /** 変わったガイドのページ。0.1.0-beta.1 までの Soroe で作ったものには無い */
  docs?: unknown[];
  /** 全部の見本に関わる設定などのうち、変わったファイル。見本は一覧に出ず、このファイルの名前だけが出る */
  shared?: string[];
};

/** 自分のコメントを見分ける印 */
export const MARK = '<!-- najimu:catalog-preview -->';

const count = ({ new: added, modified, affected, docs = [] }: Review): string =>
  `新しい見本 ${added.length}、変わったかもしれない見本 ${modified.length}、それを使う見本 ${affected.length}、ページ ${docs.length}`;

/** PR に書くコメント。同じ commit なら同じ文になるので、書き直しが要るかもこれで分かる */
export function comment({ pr, sha }: Preview, review: Review): string {
  const url = `${SITE}${PREVIEWS_DIR}/${pr}/`;
  const listed = [review.new, review.modified, review.affected, review.docs ?? []].flat().length;
  const { shared = [] } = review;
  return [
    MARK,
    '### カタログの見くらべ',
    '',
    listed === 0
      ? `一覧に出る見本もページもありません。[この PR のカタログ](${url})`
      : `**[変わった見本を見くらべる](${url}?path=/review/)**（${count(review)}）`,
    '',
    `- [この PR のカタログ](${url}) / [分かれる前のカタログ](${url}before/)`,
    '- 一覧は、変わったコードを使う見本を並べたもの。見た目が同じものも入ります。',
    ...(shared.length === 0
      ? []
      : [
          `- 全部の見本に関わるファイルも変わっています（一覧には並びません）: ${shared.map((file) => `\`${file}\``).join('、')}`,
        ]),
    '',
    `${sha} の時点。push すると更新され、PR を閉じると次にサイトを出すときに消えます。`,
  ].join('\n');
}
