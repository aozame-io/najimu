/**
 * 検索の索引。ビルドは見出しごとの文だけを書き（site/guide/searchEntries.ts）、索引はブラウザーで作る。
 * 索引を配るより小さく済み、見つかった所の前後の文も出せる。
 */
import MiniSearch from 'minisearch';

/** 見出し 1 つと、その下の文 */
export type Entry = {
  /** `ja/forms#labels`。base より後ろ */
  id: string;
  title: string;
  /** ページの題名。ページの頭の文には無い */
  page?: string;
  text: string;
};

/** Najimu の一覧（ListItem）の形 */
export type Found = { id: string; title: string; description: string; group: string };
export type Search = (words: string) => Found[];

/** 並べる数。多いほど、目当てを目で探すことになる */
const MOST = 30;

/**
 * 文を単語に分ける。空白と記号で切るだけだと、日本語・中国語は 1 文がまるごと 1 語になって、途中の語で
 * 当たらない。漢字・かなの続きは 2 文字ずつに分ける。
 */
export function tokenize(text: string): string[] {
  return text.split(/[\n\r\p{Z}\p{P}]+/u).flatMap((word) =>
    word.split(/([\p{sc=Han}\p{sc=Hira}\p{sc=Kana}ー々]+)/u).flatMap((part, index) => {
      if (index % 2 === 0) return part === '' ? [] : [part];
      const pairs = Array.from(part.matchAll(/(?=(..))/gu), ([, pair]) => pair ?? '');
      return pairs.length === 0 ? [part] : pairs;
    }),
  );
}

/** 打った言葉のあたりの文 */
export function excerpt(text: string, words: string): string {
  const lower = text.toLowerCase();
  const typed = words.toLowerCase().trim().split(/\s+/u);
  const places = typed.map((word) => lower.indexOf(word)).filter((at) => at >= 0);
  const start = Math.max(0, Math.min(...(places.length === 0 ? [0] : places)) - 30);
  return `${start === 0 ? '' : '…'}${text.slice(start, start + 120).trim()}${text.length > start + 120 ? '…' : ''}`;
}

export function searchIn(entries: readonly Entry[]): Search {
  const index = new MiniSearch<Entry>({
    fields: ['title', 'page', 'text'],
    tokenize,
    searchOptions: { fuzzy: 0.2, prefix: true, boost: { title: 4, text: 2, page: 1 } },
  });
  index.addAll(entries);
  const byId = new Map(entries.map((entry) => [entry.id, entry]));
  return (words) => {
    // 打った言葉が全部ある所だけ。無ければ、どれかがある所
    const both = index.search(words, { combineWith: 'AND' });
    const hits = both.length === 0 ? index.search(words) : both;
    const found = hits.slice(0, MOST).flatMap(({ id }) => {
      const entry = byId.get(String(id));
      if (entry === undefined) return [];
      const { title, page = title, text } = entry;
      return [{ id: entry.id, title, group: page, description: excerpt(text, words) }];
    });
    // 同じページの見つかった所を並べる。ページの順は、いちばん当たった所で決まる
    return [...Map.groupBy(found, ({ group }) => group).values()].flat();
  };
}

export async function loadSearch(url: string): Promise<Search> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${String(response.status)}`);
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- 同じビルドが書いたファイル
  return searchIn((await response.json()) as Entry[]);
}
