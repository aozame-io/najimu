/** What a project writes about its documentation, and the same with everything filled in. */
import type { Tokens } from '@najimu/core/preact';

import type { StaticBlock, StaticPage } from './slots';
import { wordsFor, type DocsWords } from './words';

export type Language = {
  /** Its own name, for the menu of languages. */
  label: string;
  /** For `<html lang>`, such as `zh-CN`. */
  lang: string;
  /** One sentence about the project, for search engines and `llms.txt`. */
  description: string;
  /**
   * What the frame of a page says, such as `search`, where it should be something else. English, Japanese and Simplified
   * Chinese are there; any other language is English without it.
   */
  words?: Partial<DocsWords>;
};

/** One text for all languages, or one for each by its key. The original stands for those left out. */
export type Localized = string | Readonly<Record<string, string>>;

export type NavItem = {
  text: Localized;
  /**
   * `introduction.md` is a page, in the language of the reader. `/catalog/` is a place on this site beside the pages, and
   * `https://…` one elsewhere. The first item that is a page counts as the current one wherever no other does.
   */
  link: Localized;
};

/** CSS, or a script that imports CSS. With `pages`, only those pages load it: globs from the folder of the pages. */
export type StyleFile = string | { file: string; pages: readonly string[] };

/** The page that something is made for. */
export type PageInfo = {
  /** The path of this build of the site: `/docs/alpha/`. */
  base: string;
  /** After it: `ja/forms`. The top page is empty. */
  path: string;
  /** The key of the language. */
  language: string;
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
  /** Beside the name: an SVG or PNG file, or `<svg …>` itself. `fill="currentColor"` in it follows the theme. */
  logo?: string;
  /** The icon of the tab: the same, or an address. Else the logo. */
  icon?: string;
  /** The main places of the site, in the bar on top. */
  nav?: readonly NavItem[];
  /** Links below the menu of pages, beside those to the `repository` and to the `package` on npm. */
  links?: readonly { text: string; href: string }[];
  /** The name on npm. The pages of a prerelease show how to install it. */
  package?: string;
  /** At the end of every page, such as the license. */
  footer?: Localized;
  /** For what `theme` cannot say. It comes after the CSS of this package. */
  styles?: readonly StyleFile[];
  /** HTML for the end of `<head>`, such as `<link>` for a typeface. */
  head?: readonly string[] | ((page: PageInfo) => readonly string[]);
  /**
   * Pages drawn by the project, by the name of their file without `.md`: `{ index: './site/Home.tsx' }`. They have the
   * whole width. A file is a component of Preact, its default export, that runs in the browser too. A function gives the
   * HTML while building, and nothing of it is sent as a script.
   */
  pages?: Readonly<Record<string, string | StaticPage>>;
  /**
   * What a page can have in its text: `<Gallery group="forms" />` on a line of its own. As in `pages`, a file runs in the
   * browser too and a function only while building.
   */
  blocks?: Readonly<Record<string, string | StaticBlock>>;
  /** Pages with a wider text, such as a list of pictures. Globs from the folder of the pages. */
  wide?: readonly string[];
  search?: {
    /** A script whose default export finds more rows for the search: `SearchMore`. */
    more?: string;
    /**
     * Shows up to three pages with a similar meaning above the others when the reader types a sentence, in any language of
     * the site: "how do I show a friend what changed" finds a page about comparing. It needs `onnxruntime-web`. The first
     * reader's question that needs it loads about 17 MB in the background, once, and not when the browser saves data.
     */
    meaning?: boolean | MeaningOptions;
  };
  /** Changes the Markdown of a page first, for marks of the project's own. `ai` is the copy for `llms.txt`. */
  expand?: (markdown: string, page: ExpandedPage) => string;
  /** Whether a translation is behind. Else the mark that `stamp` writes tells, and a page without one is not. */
  isOutdated?: (original: string, translated: string) => boolean;
  /** More languages of code, by their names in shiki. */
  codeLanguages?: readonly string[];
  /** The folder for the finished site, from the root of the repository. */
  out?: string;
  /** The names in `localStorage`, else made from `name`. Sites on one domain share it, so they must differ. */
  storage?: { language?: string; theme?: string; layout?: string };
};

export type MeaningOptions = {
  /** Pages that it does not show, such as news: globs from the folder of the pages. The top page never is. */
  exclude?: readonly string[];
};

export type ExpandedPage = {
  /** The file from the folder of the pages: `ja/forms.md`. */
  file: string;
  language: string;
  for: 'page' | 'ai';
};

export type Docs = Readonly<{
  name: string;
  /** `name` as a word for keys: `example`. */
  key: string;
  url: string;
  /** The key of the original language. */
  code: string;
  /** The path of `url`: `/docs/`. */
  base: string;
  repository: string | undefined;
  folder: string;
  original: FullLanguage;
  /** Without the original. */
  translations: Readonly<Record<string, FullLanguage>>;
  folders: readonly string[];
  isExcluded: (page: string) => boolean;
  resolveLink: (page: string, href: string) => string | undefined;
  theme: Tokens | undefined;
  logo: string | undefined;
  icon: string | undefined;
  nav: readonly NavItem[];
  links: readonly { text: string; href: string }[];
  package: string | undefined;
  footer: Localized | undefined;
  styles: readonly { file: string; pages: readonly string[] | undefined }[];
  head: (page: PageInfo) => readonly string[];
  pages: Readonly<Record<string, string | StaticPage>>;
  blocks: Readonly<Record<string, string | StaticBlock>>;
  isWide: (page: string) => boolean;
  searchMore: string | undefined;
  /** Whether a page can be found by its meaning. Not there where that is off. */
  hasMeaning: ((page: string) => boolean) | undefined;
  expand: (markdown: string, page: ExpandedPage) => string;
  isOutdated: ((original: string, translated: string) => boolean) | undefined;
  codeLanguages: readonly string[];
  out: string;
  storage: Readonly<{ language: string; theme: string; layout: string }>;
}>;

type FullLanguage = Omit<Language, 'words'> & { words: DocsWords };

/** The text for a language, by its key. */
export const localized = (text: Localized, code: string, original: string): string =>
  typeof text === 'string' ? text : (text[code] ?? text[original] ?? '');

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

/** Without the slashes at the end. */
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
/** `<Gallery />` in Markdown. Lowercase ones are HTML. */
const BLOCK = /^[A-Z]\w*$/u;

const withWords = (language: Language): FullLanguage => ({
  ...language,
  words: wordsFor(language.lang, language.words),
});

/** The links below the menu: where the project itself is, then its own. */
function linksOf({ repository, package: name, links = [] }: DocsConfig): Docs['links'] {
  const host = repository === undefined ? undefined : new URL(repository).hostname;
  return [
    ...(repository === undefined || host === undefined
      ? []
      : [{ text: host === 'github.com' ? 'GitHub' : host, href: repositoryUrl(repository) }]),
    ...(name === undefined ? [] : [{ text: 'npm', href: `https://www.npmjs.com/package/${name}` }]),
    ...links,
  ];
}

/** Whether a page is one of the globs. The same for its translations, whose names here are those of the original. */
function matcher(globs: readonly string[]): (page: string) => boolean {
  const all = globs.map((glob) => new Bun.Glob(glob));
  return (page) => all.some((glob) => glob.match(page));
}

function meaningOf(given: boolean | MeaningOptions = false): Docs['hasMeaning'] {
  if (given === false) return undefined;
  const isLeftOut = matcher(['index.md', ...((given === true ? {} : given).exclude ?? [])]);
  return (page) => !isLeftOut(page);
}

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
  const { blocks = {}, head = [], pages = {}, styles = [], nav = [] } = config;
  const unnamed = Object.keys(blocks).find((one) => !BLOCK.test(one));
  if (unnamed !== undefined)
    return stop(`blocks: ${unnamed} must start with a capital letter, such as Gallery`);
  const contents = ['', ...others.map(([code]) => `${code}/`)].map((code) => `${code}README.md`);
  return {
    name,
    key,
    code: first[0],
    url,
    base,
    repository: repository === undefined ? undefined : repositoryUrl(repository),
    folder: withoutSlash(docs.replace(/^\.\//u, '')),
    original: withWords(first[1]),
    translations: Object.fromEntries(
      others.map(([code, language]) => [code, withWords(language)] as const),
    ),
    folders,
    isExcluded: matcher([...contents, ...exclude]),
    resolveLink: config.resolveLink ?? (() => undefined),
    theme,
    logo: config.logo,
    icon: config.icon ?? config.logo,
    nav,
    links: linksOf(config),
    package: config.package,
    footer: config.footer,
    styles: styles.map((one) =>
      typeof one === 'string'
        ? { file: one, pages: undefined }
        : { file: one.file, pages: one.pages },
    ),
    head: typeof head === 'function' ? head : () => head,
    pages,
    blocks,
    isWide: matcher(config.wide ?? []),
    searchMore: config.search?.more,
    hasMeaning: meaningOf(config.search?.meaning),
    expand: config.expand ?? ((markdown) => markdown),
    isOutdated: config.isOutdated,
    codeLanguages: config.codeLanguages ?? [],
    out: config.out ?? 'dist',
    storage: {
      language: config.storage?.language ?? `${key}-docs-language`,
      theme: config.storage?.theme ?? `${key}-docs-theme`,
      layout: config.storage?.layout ?? `${key}-docs-layout`,
    },
  };
}
