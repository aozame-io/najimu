/** What a `NavList` is made of, and what can be known of it without drawing it. */
import type { ReactNode } from '#jsx';

import type { IconLike } from '../icons/icon';
import { fold } from '../lib/namedSearch';
import type { Counted } from './navCount';

type NavRow = Counted & {
  /** The name of the page or the folder. */
  title: ReactNode;
  icon?: IconLike;
  /** At the end of the row, a part of it: a `Badge`, an icon that says how it went. */
  mark?: ReactNode;
  /** Buttons of their own after the row, such as a `Menu`. A mouse sees them on the row it is over. */
  actions?: ReactNode;
  /** Other words that a search finds it by. Also its title, where that is not a text. */
  keywords?: string;
};

/** A page, with a link to it. */
export type NavItem = NavRow & {
  /** The address of the page. */
  href: string;
  /** What tells it from the others in `expanded`. Left out, the `href` does. */
  id?: string;
  /** The page that is shown. */
  current?: boolean;
  /** Pages below it. */
  items?: readonly NavEntry[];
  section?: never;
};

/** Pages under a name that is no page itself. */
export type NavFolder = NavRow & {
  id: string;
  items: readonly NavEntry[];
  href?: never;
  current?: never;
  section?: never;
};

/** Pages under a small heading. They are not indented. It is open at first. */
export type NavSection = NavRow & {
  section: true;
  id: string;
  items: readonly NavEntry[];
  href?: never;
  current?: never;
};

export type NavEntry = NavItem | NavFolder | NavSection;

export const idOf = (entry: NavEntry): string => entry.id ?? entry.href ?? '';
export const textOf = ({ title }: NavEntry): string | undefined =>
  typeof title === 'string' ? title : undefined;
export const hasBelow = ({ items = [] }: NavEntry): boolean => items.length > 0;

/** The ids of what the shown page is in, from the top, and its own last. Empty where there is none. */
export function pathToCurrent(entries: readonly NavEntry[]): string[] {
  const at = entries.find(
    (entry) => entry.current === true || pathToCurrent(entry.items ?? []).length > 0,
  );
  if (at === undefined) return [];
  return at.current === true ? [idOf(at)] : [idOf(at), ...pathToCurrent(at.items ?? [])];
}

/** Everything that can be opened and closed. */
export const branchesOf = (entries: readonly NavEntry[]): NavEntry[] =>
  entries.flatMap((entry) => (hasBelow(entry) ? [entry, ...branchesOf(entry.items ?? [])] : []));

/** The entries that fit all the words, and those above them. The names above an entry count as its own. */
export function entriesFitting(entries: readonly NavEntry[], text: string): readonly NavEntry[] {
  const words = fold(text).split(/\s+/u).filter(Boolean);
  if (words.length === 0) return entries;
  const fitting = (list: readonly NavEntry[], above: string): NavEntry[] =>
    list.flatMap((entry) => {
      const own = `${above} ${fold(`${textOf(entry) ?? ''} ${entry.keywords ?? ''}`)}`;
      const items = fitting(entry.items ?? [], own);
      const isPage = entry.href !== undefined;
      if (items.length === 0 && !(isPage && words.every((word) => own.includes(word)))) return [];
      const found: NavEntry = { ...entry, items };
      return [found];
    });
  return fitting(entries, '');
}

/** How many pages there are, whether they are in sight or not. */
export const pagesIn = (entries: readonly NavEntry[]): number =>
  entries.reduce(
    (sum, { href, items = [] }) => sum + (href === undefined ? 0 : 1) + pagesIn(items),
    0,
  );

/** A row of icons has no names to put pages under: those of a folder or a section stand by themselves. */
export const flatPages = (entries: readonly NavEntry[]): NavItem[] =>
  entries.flatMap((entry) => (entry.href === undefined ? flatPages(entry.items) : [entry]));
