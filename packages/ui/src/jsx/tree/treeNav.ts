/** What a key does in a tree, as the ARIA Authoring Practices describe it. */
import type { ReactNode } from '#jsx';

import type { IconLike } from '../icons/icon';
import { LIST_MOVES, moved } from '../select/listNav';

export type TreeItem = {
  /** Tells the items apart. */
  id: string;
  /** The words that show. The letters on the keyboard go by them, and what is chosen is told with them. */
  title: string;
  /** Drawn in place of the `title`: with the part that was searched for in bold. */
  label?: ReactNode;
  /** What a screen reader says for the row, in place of the words in it. */
  name?: string | undefined;
  icon?: IconLike;
  /** What is in it. An empty list is a folder with nothing in it. */
  children?: readonly TreeItem[];
  /** Makes the title a link, which can also be opened in a new tab. The app says with `selected` which one shows. */
  href?: string | undefined;
  /** At the end of the row, a part of it: a `Badge`, an icon that says how it went. */
  mark?: ReactNode;
  /**
   * Buttons of their own at the end of the row, such as a `Menu`. A mouse sees them on the row it is over.
   * With the keys, Tab goes from the row to them.
   */
  actions?: ReactNode;
  /** `false`: this row has no button for the `menu` and the `panel` of the tree. */
  menu?: boolean | undefined;
  /**
   * A small heading over its `children`, which are always there and not indented. The keys pass it by, so it
   * has no `actions`. Not in another section.
   */
  section?: boolean | undefined;
  /**
   * For a `section`: it opens and closes as the other items do, with `expanded`. The keys then come to the
   * heading, and it can have `actions`. A press on it does not choose it.
   */
  collapsible?: boolean | undefined;
  /**
   * What is in it is on its way: `true`, or the words to say it with. It shows inside while the item
   * is open, after the `children` that are there. Give an item that was never opened `children: []`.
   */
  loading?: boolean | string | undefined;
  /** What is in it could not be fetched: the sentence for the user. It counts before `loading`. */
  error?: ReactNode;
};

/** An item that shows, the one it is in, and its place among those beside it. */
export type Shown<T extends TreeItem = TreeItem> = {
  id: string;
  title: string;
  item: T;
  parent: string | undefined;
  /** From 1. */
  level: number;
  place: number;
  count: number;
  /** How many of those it is in are headings: what is in one is not indented. */
  flat: number;
  /** The section it stands in, where its title is the heading over it. */
  under?: T;
  /** Not the `item` itself, but the row in it that says why its content did not come. */
  failed?: true;
};

/** The id of the row that says why the content of an item did not come. */
const failedIn = (id: string): string => `failed:${id}`;

/** How many of them are rows. Those of a section count for themselves. */
const rowsIn = (items: readonly TreeItem[]): number =>
  items.reduce((sum, item) => sum + (isSection(item) ? 0 : 1), 0);
/** A heading that is no row, over rows that are always there. */
const isSection = ({ section, collapsible }: TreeItem): boolean =>
  section === true && collapsible !== true;
/** How far a row is from the start, from 1, and what is in it. */
export const depthOf = ({ level, flat }: Shown): number => level - flat;
export const depthIn = (shown: Shown): number =>
  depthOf(shown) + (shown.item.section === true ? 0 : 1);

/** The items that show, from top to bottom. An open one that `hasFailed` has one more row in it. */
export function shownItems<T extends TreeItem>(
  items: readonly T[],
  expanded: ReadonlySet<string>,
  hasFailed: (item: T) => boolean = () => false,
): Shown<T>[] {
  const out: Shown<T>[] = [];
  const walk = (
    list: readonly T[],
    parent: string | undefined,
    level: number,
    count: number,
    flat: number,
    under?: T,
  ): void => {
    let place = 0;
    list.forEach((item) => {
      const { id, title, children } = item;
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- 中にあるものも同じ種類。TypeScript では書けない
      const inside = (children ?? []) as readonly T[];
      if (isSection(item)) {
        walk(inside, parent, level, rowsIn(inside), flat, item);
        return;
      }
      place += 1;
      const at = { id, title, item, parent, level, place, count, flat };
      out.push(under === undefined ? at : { ...at, under });
      if (children === undefined || !expanded.has(id)) return;
      const isFailed = hasFailed(item);
      const all = rowsIn(inside) + (isFailed ? 1 : 0);
      const flatIn = flat + (item.section === true ? 1 : 0);
      walk(inside, id, level + 1, all, flatIn);
      if (!isFailed) return;
      const last = { parent: id, level: level + 1, place: all, count: all, flat: flatIn };
      out.push({ id: failedIn(id), title: '', item, ...last, failed: true });
    });
  };
  walk(items, undefined, 1, rowsIn(items), 0);
  return out;
}

export type TreeMove = { goTo?: string | undefined; open?: string; close?: string };

/** Opens and closes with the arrows to the sides, or goes in and out. The others go through the list. */
export function treeMove(
  key: string,
  at: string,
  shown: readonly Shown[],
  expanded: ReadonlySet<string>,
  canClose: boolean,
): TreeMove | undefined {
  const move = LIST_MOVES[key];
  if (move !== undefined) {
    // A tree has a top and a bottom: it does not go round
    const isEnd = (move === 'next' ? shown.at(-1) : shown[0])?.id === at;
    return isEnd && (move === 'next' || move === 'previous')
      ? {}
      : { goTo: moved(shown, at, move) };
  }
  const own = shown.find(({ id }) => id === at);
  if (own === undefined) return undefined;
  const isOpen = expanded.has(at) && own.item.children !== undefined;
  if (key === 'ArrowRight') {
    if (own.item.children === undefined || own.failed === true) return {};
    return isOpen ? { goTo: shown.find(({ parent }) => parent === at)?.id } : { open: at };
  }
  if (key === 'ArrowLeft') return isOpen && canClose ? { close: at } : { goTo: own.parent };
  return undefined;
}
