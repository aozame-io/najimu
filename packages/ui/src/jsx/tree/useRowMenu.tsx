/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
/** The menus of the rows of a tree: a button on each row, and one menu for all, that of the open one. */
import { useEffect, useRef, useState, type ReactNode } from '#jsx';

import { RowMenu } from './treeMenu';

export type TreeMenuProps<T> = {
  /**
   * The `MenuItem`s for a row, behind a button at its end. It is only called for the one that is open, so
   * thousands of rows can have one. Not with `children`.
   */
  menu?: ((item: T) => ReactNode) | undefined;
  /**
   * What is above the items of the `menu`, or there without one: a button that runs the tests of the row, and
   * how they went. It is called as `menu` is, and also gets what closes it.
   */
  panel?: ((item: T, close: () => void) => ReactNode) | undefined;
  /**
   * Opens the `menu` or the `panel` of the row with this id from the app, for a shortcut. `true` is the row that
   * the focus is or was on, or else the chosen one. Give it `onMenuToggle` too, and keep what that says. Left
   * out, only the buttons open them.
   */
  menuOpen?: string | true | undefined;
  /** Gets the id of the row whose menu the user opened, and nothing when it closes. Not told what `menuOpen` does. */
  onMenuToggle?: ((id: string | undefined) => void) | undefined;
};

type Rows<T> = {
  /** The row that the Tab key comes to. */
  at: string | undefined;
  itemOf: (id: string) => T | undefined;
  rowOf: (id: string) => HTMLElement | undefined;
  /** Gives a row the focus, also one that is not on the page yet. */
  goTo: (id: string) => void;
};
/** Closes the menu that is open. `hold` is given what does it, and nothing when none is. */
const createCloser = () => {
  let held: (() => void) | undefined;
  return {
    hold: (close: (() => void) | undefined): void => {
      held = close;
    },
    isOpen: (): boolean => held !== undefined,
    close: (): void => held?.(),
  };
};
export type Closer = ReturnType<typeof createCloser>;
type Opened = { id: string; button: HTMLElement; from?: HTMLElement | undefined };

/** `view` is the open menu, and `press` opens and closes it, where the button of a row was pressed. */
export function useRowMenu<T>(
  { menu, panel, menuOpen, onMenuToggle }: TreeMenuProps<T>,
  rows: Rows<T>,
): { view: ReactNode; press: (target: unknown, id: string) => void } {
  const [opened, setOpened] = useState<Opened | undefined>(undefined);
  const closer = useRef(createCloser()).current;
  const { at, itemOf } = rows;
  const rowsRef = useRef(rows);
  useEffect(() => {
    rowsRef.current = rows;
  }, [rows]);
  /** What the app knows to be open: it is only told what it did not do. */
  const knownRef = useRef<string | undefined>(undefined);
  /** Whether the app said so since it opened. Before that, a `menuOpen` of nothing is still from the last one. */
  const isSaidRef = useRef(false);
  /** The `menuOpen` that is dealt with, and the row that it waits for. */
  const askedRef = useRef<string | true | undefined>(undefined);
  const wantedRef = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (askedRef.current === menuOpen) return;
    const { itemOf: find, rowOf, goTo } = rowsRef.current;
    const id = menuOpen === true ? (wantedRef.current ?? at) : menuOpen;
    if (id !== undefined && id !== knownRef.current && find(id) !== undefined) {
      const row = rowOf(id);
      if (row === undefined) {
        // Far from what is in sight: it is drawn for the focus, and this comes by again
        if (wantedRef.current !== id) goTo(id);
        wantedRef.current = id;
        return;
      }
      const button = row.querySelector<HTMLElement>('[data-menu]');
      if (button !== null) {
        const { activeElement: now } = document;
        const from = now instanceof HTMLElement && now !== document.body ? now : row;
        row.scrollIntoView({ block: 'nearest' });
        knownRef.current = id;
        isSaidRef.current = true;
        setOpened({ id, button, from });
      }
    } else if (id !== undefined) isSaidRef.current = id === knownRef.current;
    else if (knownRef.current !== undefined && isSaidRef.current) {
      knownRef.current = undefined;
      closer.close();
    }
    askedRef.current = menuOpen;
    wantedRef.current = undefined;
  }, [menuOpen, at, closer]);
  // The app took the tree away itself
  useEffect(
    () => () => {
      knownRef.current = undefined;
    },
    [],
  );
  // Another one may have opened meanwhile
  const button = opened?.button;
  const onClose = (): void => {
    setOpened((now) => (now?.button === button ? undefined : now));
    if (opened === undefined || knownRef.current !== opened.id) return;
    knownRef.current = undefined;
    onMenuToggle?.(undefined);
  };
  const item = opened === undefined ? undefined : itemOf(opened.id);
  const hasNone = menu === undefined && panel === undefined;
  return {
    view:
      hasNone || opened === undefined || item === undefined ? null : (
        <RowMenu
          key={opened.id}
          button={opened.button}
          from={opened.from}
          closer={closer}
          onClose={onClose}
          isPanel={panel !== undefined}
          panel={panel?.(item, closer.close)}
        >
          {menu?.(item)}
        </RowMenu>
      ),
    press: (target, id) => {
      const pressed = target instanceof Element ? target.closest('[data-menu]') : null;
      if (!(pressed instanceof HTMLElement)) return;
      if (closer.isOpen() && button === pressed) {
        closer.close();
        return;
      }
      setOpened({ id, button: pressed });
      knownRef.current = id;
      isSaidRef.current = false;
      onMenuToggle?.(id);
    },
  };
}
