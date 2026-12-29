/** What every page of a site has in common. The build writes it into the script, and draws with the same. */
import { createContext, type ComponentType } from 'preact';
import { useContext } from 'preact/hooks';

import type { SearchMore } from '../slots';
import type { DocsWords } from '../words';

/** One place of the bar on top, for one language. `href` goes after the base unless it is a whole address. */
export type Place = { title: string; href: string; isPage: boolean };

export type SiteLanguage = {
  /** Undefined for the original, which is not in a folder of its own. */
  code?: string | undefined;
  /** Its key, the original too. */
  key: string;
  label: string;
  lang: string;
  words: DocsWords;
  places: readonly Place[];
  /** Whether the search finds pages by their meaning, where the site has that. */
  hasMeaning: boolean;
  /** The places in each guide. */
  guides: Readonly<Record<string, readonly Place[]>>;
  footer: string;
};

/** What the frame of a page says of the project, or of the guide the page is in. */
export type About = {
  name: string;
  package?: string | undefined;
  links: readonly { text: string; href: string }[];
};

export type Site = About & {
  /** The logo as it is in the page: `<svg …>` or `<img …>`. */
  logo: string;
  /** The command for a prerelease, with `{package}` and `{tag}` in it. */
  install: string;
  guides: Readonly<Record<string, About>>;
  storage: { language: string; theme: string; layout: string };
  /** The original first. */
  languages: readonly SiteLanguage[];
};

export type Slots = {
  /** What runs in the pages, by the name in `data-island`. Loaded where it is. */
  // oxlint-disable-next-line typescript/no-explicit-any -- each has props of its own, which the build writes
  islands: Readonly<Record<string, () => Promise<{ default: ComponentType<any> }>>>;
  more?: (() => Promise<{ default: SearchMore }>) | undefined;
  /** The script that finds pages by their meaning, from the path of the build. */
  meaning?: string | undefined;
};

const SiteContext = createContext<{ site: Site; slots: Slots } | undefined>(undefined);
export const SiteProvider = SiteContext.Provider;

export function useSite(): { site: Site; slots: Slots } {
  const found = useContext(SiteContext);
  if (found === undefined) throw new Error('outside of a site');
  return found;
}

export function languageOf(site: Site, code: string | undefined): SiteLanguage {
  const found = site.languages.find((language) => language.code === code) ?? site.languages[0];
  if (found === undefined) throw new Error('a site without a language');
  return found;
}

export const aboutOf = (site: Site, { guide }: { guide?: string | undefined }): About =>
  (guide === undefined ? undefined : site.guides[guide]) ?? site;

export const installOf = ({ install }: Site, name: string, tag: string): string =>
  install.replaceAll('{package}', name).replaceAll('{tag}', tag);

export const useLanguage = (code: string | undefined): SiteLanguage =>
  languageOf(useSite().site, code);
