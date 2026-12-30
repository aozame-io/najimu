/** What a key does in a tree, as the ARIA Authoring Practices describe it. */
import type { ReactNode } from '#jsx';

import type { IconLike } from '../icons/icon';
import { LIST_MOVES, moved } from '../select/listNav';

export type TreeItem = {
  /** Tells the items apart. */
  id: string;
  /** The words that show. */
  title: string;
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
  /**
   * A small heading over its `children`, which are always there and not indented. The keys pass it by. Not
   * in another section.
   */
  section?: boolean | undefined;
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
const isSection = ({ section }: TreeItem): boolean => section === true;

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
    under?: T,
  ): void => {
    let place = 0;
    list.forEach((item) => {
      const { id, title, children } = item;
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- 中にあるものも同じ種類。TypeScript では書けない
      const inside = (children ?? []) as readonly T[];
      if (isSection(item)) {
        walk(inside, parent, level, rowsIn(inside), item);
        return;
      }
      place += 1;
      const at = { id, title, item, parent, level, place, count };
      out.push(under === undefined ? at : { ...at, under });
      if (children === undefined || !expanded.has(id)) return;
      const isFailed = hasFailed(item);
      const all = rowsIn(inside) + (isFailed ? 1 : 0);
      walk(inside, id, level + 1, all);
      if (!isFailed) return;
      const last = { parent: id, level: level + 1, place: all, count: all };
      out.push({ id: failedIn(id), title: '', item, ...last, failed: true });
    });
  };
  walk(items, undefined, 1, rowsIn(items));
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
