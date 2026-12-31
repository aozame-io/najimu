/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
/** The menus of the rows of a tree: a button on each row, and one menu for all, that of the open one. */
import { useRef, useState, type ReactNode } from '#jsx';

import { RowMenu } from './treeMenu';

/** `view` is the open menu, and `press` opens and closes it, where the button of a row was pressed. */
export function useRowMenu<T>(
  menu: ((item: T) => ReactNode) | undefined,
  itemOf: (id: string) => T | undefined,
): { view: ReactNode; press: (target: unknown, id: string) => void } {
  const [opened, setOpened] = useState<{ id: string; button: HTMLElement } | undefined>(undefined);
  const closeRef = useRef<(() => void) | undefined>(undefined);
  // Another one may have opened meanwhile
  const button = opened?.button;
  const onClose = (): void => setOpened((now) => (now?.button === button ? undefined : now));
  const item = opened === undefined ? undefined : itemOf(opened.id);
  return {
    view:
      menu === undefined || opened === undefined || item === undefined ? null : (
        <RowMenu key={opened.id} button={opened.button} closeRef={closeRef} onClose={onClose}>
          {menu(item)}
        </RowMenu>
      ),
    press: (target, id) => {
      const pressed = target instanceof Element ? target.closest('[data-menu]') : null;
      if (!(pressed instanceof HTMLElement)) return;
      if (closeRef.current !== undefined && button === pressed) closeRef.current();
      else setOpened({ id, button: pressed });
    },
  };
}
