/** What a project writes about its documentation, and the same with everything filled in (`defineDocs`). */
import type { Tokens } from '@najimu/core/preact';

import type { StaticBlock, StaticPage } from './slots';
import type { DocsWords } from './words';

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

/** One of several guides on a site, such as one for each package of a repository. */
export type Guide = {
  /** Takes the place of the name of the site in the bar, and in the titles of its pages. */
  name: string;
  /** One sentence, for search engines and `llms.txt`. */
  description: Localized;
  /** The bar on top of its pages. Else that of the site. */
  nav?: readonly NavItem[];
  /** The name on npm. Else that of the site. */
  package?: string;
  /** Its version, for the pages as Markdown. Only for a site without channels. */
  version?: string;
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
  /**
   * The picture that chats and social networks show large with a link to the site: a PNG, JPEG or WebP file, or a whole
   * address. 1200 by 630 fits everywhere. For one that is not the same on every page, write `og:image` in `head`.
   */
  image?: Localized;
  /** The main places of the site, in the bar on top. */
  nav?: readonly NavItem[];
  /** Links below the menu of pages, beside those to the `repository` and to the `package` on npm. */
  links?: readonly { text: string; href: string }[];
  /** The name on npm. The pages of a prerelease show how to install it. */
  package?: string;
  /** How to install it there, else `bun add {package}@{tag}`: `bun add --dev {package}@{tag}`. */
  install?: string;
  /**
   * Several guides on one site, by the name of their folder: `docs/pwa/` is `pwa`. Each has a table of contents of its own
   * (`docs/pwa/README.md`), a top page (`docs/pwa/index.md`) and an `llms.txt`. The search shows its pages first.
   */
  guides?: Readonly<Record<string, Guide>>;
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
     * reader's question that needs it loads about 18 MB in the background, once, and not when the browser saves data.
     */
    meaning?: boolean | MeaningOptions;
    /**
     * Other words that readers type for a page or a heading, by its address in the original language:
     * `{ 'components#a-dialog': ['modal', 'モーダル'] }`. They count in every language as the heading itself does. One
     * for a heading that is not there stops the build.
     */
    synonyms?: Readonly<Record<string, readonly string[]>>;
  };
  /**
   * What the pages explain by its name, such as the components of a package. `llms.txt` then says which page has which, and
   * each of them has a short Markdown of its own for an AI: `/parts/Button.md`.
   */
  parts?: PartsOptions;
  /** Changes the Markdown of a page first, for marks of the project's own. `ai` is the copy for `llms.txt`. */
  expand?: (markdown: string, page: ExpandedPage) => string;
  /** Whether a translation is behind. Else the mark that `stamp` writes tells, and a page without one is not. */
  isOutdated?: (original: string, translated: string) => boolean;
  /** The languages of code in the pages are found. This is for more, such as in what a block renders, by their names in shiki. */
  codeLanguages?: readonly string[];
  /** The folder for the finished site, from the root of the repository. */
  out?: string;
  /** The names in `localStorage`, else made from `name`. Sites on one domain share it, so they must differ. */
  storage?: { language?: string; theme?: string; layout?: string };
};

export type PartsOptions = {
  /** `['Button', 'useToast']`. A function runs only when the site is built. One that is on no page stops the build. */
  names: readonly string[] | (() => readonly string[]);
  /**
   * Whether a piece of a page, from one `##` or `###` to the next, is the one about it: a mark that `expand` turns into a
   * table, for example. Else it is where the text has the name most.
   */
  isAbout?: (name: string, markdown: string) => boolean;
  /**
   * Changes the Markdown of a part before `expand` does: to add how it is imported, or take out what is about the whole
   * page.
   */
  write?: (name: string, markdown: string) => string;
  /** Pages that only mention them, such as news: globs from the folder of the pages. The top pages never count. */
  exclude?: readonly string[];
};

export type MeaningOptions = {
  /** Pages that it does not show, such as news: globs from the folder of the pages. The top page never is. */
  exclude?: readonly string[];
  /** Only for readers of these languages, by their keys. Else for all of them. */
  languages?: readonly string[];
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
  image: Localized | undefined;
  nav: readonly NavItem[];
  links: readonly { text: string; href: string }[];
  package: string | undefined;
  install: string;
  guides: Readonly<Record<string, FullGuide>>;
  footer: Localized | undefined;
  styles: readonly { file: string; pages: readonly string[] | undefined }[];
  head: (page: PageInfo) => readonly string[];
  pages: Readonly<Record<string, string | StaticPage>>;
  blocks: Readonly<Record<string, string | StaticBlock>>;
  isWide: (page: string) => boolean;
  searchMore: string | undefined;
  synonyms: Readonly<Record<string, readonly string[]>>;
  /** Whether a page can be found by its meaning. Not there where that is off. */
  hasMeaning: ((page: string) => boolean) | undefined;
  /** The keys of the languages whose readers can find it so. */
  meaningIn: readonly string[];
  parts:
    | {
        names: () => readonly string[];
        isAbout: (name: string, markdown: string) => boolean;
        write: (name: string, markdown: string) => string;
        /** Whether a page can be the one about a part. */
        canHave: (page: string) => boolean;
      }
    | undefined;
  expand: (markdown: string, page: ExpandedPage) => string;
  isOutdated: ((original: string, translated: string) => boolean) | undefined;
  codeLanguages: readonly string[];
  out: string;
  storage: Readonly<{ language: string; theme: string; layout: string }>;
}>;

type FullGuide = {
  name: string;
  description: Localized;
  nav: readonly NavItem[];
  package: string | undefined;
  links: readonly { text: string; href: string }[];
  version: string | undefined;
};

export type FullLanguage = Omit<Language, 'words'> & { words: DocsWords };

/** The text for a language, by its key. */
export const localized = (text: Localized, code: string, original: string): string =>
  typeof text === 'string' ? text : (text[code] ?? text[original] ?? '');
