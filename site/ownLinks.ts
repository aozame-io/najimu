/**
 * このリポジトリとサイトへの、絶対 URL で書いたリンク（npm に出る README にも要る書き方）が切れていないか。
 * VitePress が見るのは相対のリンクだけなので、手元のファイルと見比べる。ネットワークは使わない。
 */
import { REPO, SITE } from './meta';

type OwnPlaces = {
  /** リポジトリの中に、そのパスがあるか */
  inRepo: (path: string) => Promise<boolean>;
  /** ビルドしたサイトの中に、そのパスがあるか */
  inSite: (path: string) => Promise<boolean>;
  /** カタログのページとストーリーの id */
  entries: ReadonlySet<string>;
};

const IN_REPO = new RegExp(`^${RegExp.escape(REPO)}/(?:blob|tree)/main/(?<path>[^?#]*)`, 'u');

function isAlive(link: string, { inRepo, inSite, entries }: OwnPlaces): Promise<boolean> {
  const path = IN_REPO.exec(link)?.groups?.['path'];
  if (path !== undefined) return inRepo(decodeURIComponent(path));
  if (!link.startsWith(SITE)) return Promise.resolve(true);
  const { pathname, searchParams } = new URL(link);
  const entry = /^\/(?:docs|story)\/(?<id>.+)$/u.exec(searchParams.get('path') ?? '')?.groups?.[
    'id'
  ];
  return entry === undefined
    ? inSite(decodeURIComponent(pathname.slice(new URL(SITE).pathname.length)))
    : Promise.resolve(entries.has(entry));
}

/** 行き先の無いリンク。`texts` はファイルの名前 → Markdown */
export async function deadOwnLinks(
  texts: ReadonlyMap<string, string>,
  places: OwnPlaces,
): Promise<string[]> {
  const links = [...texts].flatMap(([file, text]) =>
    [...text.matchAll(/https:\/\/[^\s"'`<>()[\]]+/gu)].map(([url]) => ({
      file,
      link: url.replace(/[.,:;]+$/u, ''),
    })),
  );
  const found = await Promise.all(
    links.map(async ({ file, link }) =>
      (await isAlive(link, places)) ? [] : [`${file} の ${link} の行き先が無い`],
    ),
  );
  return [...new Set(found.flat())];
}
