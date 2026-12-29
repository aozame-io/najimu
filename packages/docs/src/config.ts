/** What a project writes about its documentation, and the same with everything filled in. */
import type { Tokens } from '@najimu/core/preact';

export type Language = {
  /** Its own name, for the menu of languages. */
  label: string;
  /** For `<html lang>`, such as `zh-CN`. */
  lang: string;
  /** One sentence about the project, for search engines and `llms.txt`. */
  description: string;
};

export type DocsConfig = {
  name: string;
  /** Where the site is published: `https://example.com/docs/`. */
  url: string;
  /** Links to files that are not on the site go here: `https://github.com/example/example`. */
  repository?: string;
  /** The folder of the pages, from the root of the repository. */
  docs?: string;
  /**
   * The first one is the original, in the folder of the pages itself. The others are in a folder with the name of
   * their key, such as `docs/ja/`.
   */
  languages: Readonly<Record<string, Language>>;
  /** Pages that are not on the site, as globs from the folder of the pages. The tables of contents never are. */
  exclude?: readonly string[];
  /** Folders of the site that are built apart from the pages, such as `catalog`. */
  folders?: readonly string[];
  /**
   * Where a link goes on the site, for those that need another address than the Markdown has. `page` is the file from
   * the folder of the pages. `/catalog/` is a place on this site, and `undefined` leaves the link to the others.
   */
  resolveLink?: (page: string, href: string) => string | undefined;
  /** The same as `tokens` of `UiProvider`. */
  theme?: Tokens;
  /** The names in `localStorage`, else made from `name`. Sites on one domain share it, so they must differ. */
  storage?: { language?: string; theme?: string };
};

export type Docs = Readonly<{
  name: string;
  /** `name` as a word for keys: `example`. */
  key: string;
  url: string;
  /** The path of `url`: `/docs/`. */
  base: string;
  repository: string | undefined;
  folder: string;
  original: Language;
  /** Without the original. */
  translations: Readonly<Record<string, Language>>;
  folders: readonly string[];
  isExcluded: (page: string) => boolean;
  resolveLink: (page: string, href: string) => string | undefined;
  theme: Tokens | undefined;
  storage: Readonly<{ language: string; theme: string }>;
}>;

const stop = (what: string): never => {
  throw new Error(`defineDocs: ${what}`);
};

function siteUrl(url: string): URL {
  const parsed = URL.parse(url);
  if (parsed === null || !/^https?:$/u.test(parsed.protocol))
    return stop(`url must be a whole address, such as https://example.com/docs/ (it is ${url})`);
  if (parsed.search !== '' || parsed.hash !== '') return stop(`url takes no ? and no # (${url})`);
  if (!parsed.pathname.endsWith('/')) return stop(`url must end with / (${url})`);
  return parsed;
}

function withoutSlash(path: string): string {
  const parts = path.split('/');
  return parts.slice(0, parts.findLastIndex((part) => part !== '') + 1).join('/');
}

const repositoryUrl = (url: string): string => {
  if (URL.parse(url)?.protocol !== 'https:')
    return stop(`repository must start with https:// (${url})`);
  return withoutSlash(url);
};

/** The names of folders, for the paths of the site */
const FOLDER = /^[\w-]+$/u;

export function defineDocs(config: DocsConfig): Docs {
  const { name, repository, docs = 'docs', languages, exclude = [], folders = [], theme } = config;
  const { href: url, pathname: base } = siteUrl(config.url);
  const [first, ...others] = Object.entries(languages);
  if (first === undefined) return stop('languages needs at least one');
  const names = [...folders, ...others.map(([code]) => code)];
  const wrong = names.find((one) => !FOLDER.test(one));
  if (wrong !== undefined) return stop(`${wrong} cannot be the name of a folder`);
  const twice = names.find((one, i) => names.indexOf(one) !== i);
  if (twice !== undefined) return stop(`${twice} is a language and a folder, or is there twice`);
  const key = name
    .toLowerCase()
    .replaceAll(/[^\p{L}\p{N}]+/gu, '-')
    .replaceAll(/^-|-$/gu, '');
  if (key === '') return stop('name needs a letter');
  const contents = ['', ...others.map(([code]) => `${code}/`)].map((code) => `${code}README.md`);
  const hidden = [...contents, ...exclude].map((glob) => new Bun.Glob(glob));
  return {
    name,
    key,
    url,
    base,
    repository: repository === undefined ? undefined : repositoryUrl(repository),
    folder: withoutSlash(docs.replace(/^\.\//u, '')),
    original: first[1],
    translations: Object.fromEntries(others),
    folders,
    isExcluded: (page) => hidden.some((glob) => glob.match(page)),
    resolveLink: config.resolveLink ?? (() => undefined),
    theme,
    storage: {
      language: config.storage?.language ?? `${key}-docs-language`,
      theme: config.storage?.theme ?? `${key}-docs-theme`,
    },
  };
}
