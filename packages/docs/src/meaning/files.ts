/** What the search by meaning loads, as the build (./write.ts) and the worker (./worker.ts) agree on it. */

/** How long the list of numbers of a text is. */
export const DIMENSIONS = 384;
/** In the table of words, row 0 is the start of a text and row 1 its end. The words come after them. */
export const FIRST_WORD = 2;

/** Beside the words of the search. */
export const FOLDER = 'search/';
/** `Files` as JSON, the only one whose name stays. */
export const INDEX = 'meaning.json';

type Kind = 'runtime' | 'encoder' | 'words' | 'steps' | 'names' | 'vectors';
/** The names change with the content, so that a browser loads each only once. */
export type Files = Readonly<Record<Kind, string>> & {
  /** For each language by its key: the ids of the entries (../search.ts), in the order of the vectors. */
  readonly rows: Readonly<Record<string, string>>;
};

/** From the page to the worker. */
export type Ask = {
  id: number;
  /** Empty only to load everything, without an answer. */
  text: string;
  /** The key of the language. */
  language: string;
  /** The guide that is open, where a site has several: `ja/pwa/`. */
  here: string | undefined;
  /** The pages that the words were found in, the best first. */
  worded: readonly string[];
  /** The whole address of `FOLDER`. */
  home: string;
  /** What the files are kept under in the browser. */
  cache: string;
};
/** And back: the ids of the entries, the nearest first. After `failed` there is no use in asking again. */
export type Answer = { type: 'near'; id: number; found: readonly string[] } | { type: 'failed' };
