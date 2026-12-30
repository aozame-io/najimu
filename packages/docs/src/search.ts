/**
 * The search, for the browser. The build writes only the text below each heading, and the index is made here: that is
 * less to download than an index, and the words around a hit can be shown.
 */
import MiniSearch, { type SearchOptions } from 'minisearch';

/** A heading and the text below it. */
export type Entry = {
  /** After the base of the site: `ja/forms#labels`. */
  id: string;
  title: string;
  /** The title of the page. Not there for the text on top of it. */
  page?: string;
  text: string;
  /** What readers also call it: `search.synonyms` of the config. */
  synonyms?: readonly string[];
};

type Found = { id: string; title: string; description: string; group: string };
export type Search = {
  /** The headings with the words. The pages below `here` come first, such as `ja/pwa/`. */
  withWords: (words: string, here?: string) => Found[];
  /** Those with these ids, in one group. */
  near: (ids: readonly string[], group: string) => Found[];
};

/** The longer the list, the more a person has to look for it again. */
const MOST = 30;

/**
 * Cuts text into words. Chinese and Japanese have no spaces, so a sentence would be one word that nothing inside it
 * finds: they are cut into pairs of characters.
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

const EASTERN = /[\p{sc=Han}\p{sc=Hira}\p{sc=Kana}ー々]/u;
/** The first of 1,024 characters that no text uses. */
const PARTS = 0xe0_00;

/**
 * As the index keeps a word. It looks for each letter among all that can follow, one by one. That takes seconds in Safari
 * with thousands of Chinese and Japanese characters, so each of them is two parts there.
 */
function kept(word: string): string {
  if (!EASTERN.test(word)) return word.toLowerCase();
  return Array.from(word, (letter) => {
    const code = letter.codePointAt(0) ?? 0;
    return String.fromCodePoint(PARTS + 256 + Math.floor(code / 256), PARTS + (code % 256));
  }).join('');
}

/** For a word as it is kept. A pair of characters is too short for a slip of the finger. */
const slips = (word: string): number | false => {
  const first = word.codePointAt(0) ?? 0;
  return first >= PARTS && first < PARTS + 1024 ? false : 0.2;
};

const flat = (text: string): string => text.trim().toLowerCase();

/** The text around the words that were typed. */
export function excerpt(text: string, words: string): string {
  const lower = text.toLowerCase();
  const typed = words.toLowerCase().trim().split(/\s+/u);
  const places = typed.map((word) => lower.indexOf(word)).filter((at) => at >= 0);
  const start = Math.max(0, Math.min(...(places.length === 0 ? [0] : places)) - 30);
  return `${start === 0 ? '' : '…'}${text.slice(start, start + 120).trim()}${text.length > start + 120 ? '…' : ''}`;
}

export function searchIn(entries: readonly Entry[]): Search {
  const index = new MiniSearch<Entry>({
    fields: ['title', 'synonyms', 'page', 'text'],
    extractField: ({ synonyms = [], page = '', ...entry }, field) =>
      ({ ...entry, page, synonyms: synonyms.join('\n') })[field] ?? '',
    tokenize,
    processTerm: kept,
    searchOptions: {
      fuzzy: slips,
      prefix: true,
      boost: { title: 4, synonyms: 4, text: 2, page: 1 },
    },
  });
  index.addAll(entries);
  const byId = new Map(entries.map((entry) => [entry.id, entry]));
  const withWords = (words: string, here?: string): Found[] => {
    const boost: SearchOptions =
      here === undefined ? {} : { boostDocument: (id) => (String(id).startsWith(here) ? 10 : 1) };
    // Where all the words are, and only without any such place where one of them is
    const both = index.search(words, { ...boost, combineWith: 'AND' });
    const hits = both.length === 0 ? index.search(words, boost) : both;
    const entriesOf = hits.flatMap(({ id }) => byId.get(String(id)) ?? []);
    // What is called just so comes first, a page before a heading. Many rows of another page would push it down
    const asked = flat(words);
    const rankOf = ({ title, page, synonyms = [] }: Entry): number => {
      if (![title, ...synonyms].some((name) => flat(name) === asked)) return 2;
      return page === undefined ? 0 : 1;
    };
    const sorted = entriesOf.toSorted((one, other) => rankOf(one) - rankOf(other));
    const found = sorted.slice(0, MOST).map((entry) => {
      const { title, page = title, text } = entry;
      return { id: entry.id, title, group: page, description: excerpt(text, words) };
    });
    // The hits of a page stay together, at the place of its best one
    return [...Map.groupBy(found, ({ group }) => group).values()].flat();
  };
  const near = (ids: readonly string[], group: string): Found[] =>
    ids.flatMap((id) => {
      const entry = byId.get(id);
      if (entry === undefined) return [];
      const { title, page, text } = entry;
      const whole = page === undefined ? title : `${page} › ${title}`;
      return [{ id, title: whole, group, description: excerpt(text, '') }];
    });
  return { withWords, near };
}

export async function loadSearch(url: string): Promise<Search> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${String(response.status)}`);
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the same build wrote the file
  return searchIn((await response.json()) as Entry[]);
}
