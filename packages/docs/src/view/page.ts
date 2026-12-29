/** The values of one page. The build writes them into the HTML, and the browser reads them. */
import type { CurrentChannel } from '../channels';

export type Section = {
  text: string;
  /** Closed at first. */
  collapsed: boolean;
  items: { text: string; path: string }[];
};

export type Heading = { id: string; text: string; level: 2 | 3 };

export type Page = {
  /** The path of the build, with that of its channel: `/docs/main/`. */
  base: string;
  /** After the base. The top page is `''`, the page of a folder `ja/components/`. */
  path: string;
  /** The key of the guide it is in, on a site with several. */
  guide?: string | undefined;
  /** Not there for the original. */
  code?: string | undefined;
  title: string;
  headings: Heading[];
  toc: Section[];
  /** `2026-12-29` */
  updated?: string | undefined;
  /** The translation is behind the original. */
  outdated: boolean;
  /** Has the whole width of the window, and the menu closed at first: the top page and those the project draws. */
  isFront: boolean;
  isWide: boolean;
  channel: Pick<CurrentChannel, 'label' | 'menu' | 'notice'>;
  /** The file the search reads. */
  search: string;
};

/** The ids of what holds everything, of the `Page` as JSON, and of the text. */
export const ROOT = 'guide';
export const DATA = 'page';
export const ARTICLE = 'article';

/** Marks the `<body>` of 404.html. Its value is the path of the build. */
export const NOT_FOUND = 'notFound';

export const homeOf = ({ base, code }: { base: string; code?: string | undefined }): string =>
  code === undefined ? base : `${base}${code}/`;

/** The top page of the guide, or of the site. */
export const topOf = (page: {
  base: string;
  code?: string | undefined;
  guide?: string | undefined;
}) => `${homeOf(page)}${page.guide === undefined ? '' : `${page.guide}/`}`;

/** The list of the pages for an AI. A translated one is in the folder of its language, and each guide has its own. */
export const LLMS_FILE = 'llms.txt';

/** The page as Markdown: `ja/components/` → `ja/components/index.md` */
export const markdownPath = (path: string): string =>
  `${path === '' || path.endsWith('/') ? `${path}index` : path}.md`;

/** The path of the original of a page. */
export const sourcePath = ({ code, path }: Pick<Page, 'code' | 'path'>): string =>
  code === undefined ? path : path.slice(code.length + 1);
