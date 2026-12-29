/** What a project puts into the pages itself: `pages`, `blocks` and `search.more` of its config. */
import type { PageInfo } from './config';

/** What a block or a page gets, here and in the browser: `{ language, base, path }`, and what the Markdown gives it. */
export type BlockProps = PageInfo & Readonly<Record<string, string>>;

/** Gives the HTML of a block. Nothing of it runs in the browser. */
export type StaticBlock = (props: BlockProps, tools: SiteTools) => string | Promise<string>;

export type SiteTools = {
  /** The menu of the pages in this language. The paths go after `base`. */
  sections: readonly { text: string; items: readonly { text: string; path: string }[] }[];
  /** Markdown as HTML, as in the text of this page. It can have blocks too. */
  render: (markdown: string) => string;
};

/** The top of `index.md` between its `---`, as VitePress has it. */
export type Hero = {
  name: string;
  /** `<wbr>` is where a line may break. */
  text: string;
  tagline?: string;
  /** `link` is an address on the site, such as `/ja/install`, or a whole one. */
  actions?: readonly { theme?: 'brand' | 'alt'; text: string; link: string }[];
};

export type StaticPageProps = PageInfo & {
  title: string;
  /** What the file has between its `---`. */
  data: Readonly<Record<string, unknown>>;
  /** The Markdown below it, as HTML. */
  body: string;
};

/** Gives the HTML of a whole page. Nothing of it runs in the browser but the blocks from `render`. */
export type StaticPage = (props: StaticPageProps, tools: SiteTools) => string | Promise<string>;

/** What a page that is a component gets. The Markdown of its file comes below it. */
export type PageProps = PageInfo & { title: string; data: Readonly<Record<string, unknown>> };

/** One more row in the search. */
export type SearchRow = {
  title: string;
  /** After the base of the site, such as `catalog/`, or a whole address. */
  href: string;
  /** Below the title. */
  description?: string;
  /** The heading of the rows. */
  group?: string;
};

/**
 * Finds more rows for the words so far, such as with a model that knows what they mean. They come below those of the
 * pages, so that a late answer moves nothing. `signal` stops when the reader types on.
 */
export type SearchMore = (
  text: string,
  page: PageInfo & { signal: AbortSignal },
) => Promise<readonly SearchRow[]>;
