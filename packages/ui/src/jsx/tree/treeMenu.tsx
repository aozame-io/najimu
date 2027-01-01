/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useEffect, useRef, type ReactNode } from '#jsx';

import { MenuBody } from '../overlays/menu';
import { openMenuUnder } from '../overlays/menuAt';
import { MANUAL } from '../overlays/popup';
import type { Closer } from './useRowMenu';

import m from '../../shared/menu.module.css';
import p from '../overlays/contextMenu.module.css';
import s from './treeItems.module.css';

export type RowMenuProps = {
  /** The one on the row that was pressed. */
  button: HTMLElement;
  /** What gets the focus back, in place of the button. */
  from?: HTMLElement | undefined;
  /** Closes it, for the button. */
  closer: Closer;
  onClose: () => void;
  /** Whether there can be more than items in it. */
  isPanel: boolean;
  /** What is above the items. */
  panel?: ReactNode;
  children: ReactNode;
};

const isNone = (node: ReactNode): boolean => node === undefined || node === null || node === false;

/** The open menu of a row of a tree. Not in the row, whose words and keys are its own. */
export function RowMenu(props: RowMenuProps) {
  const { button, from, closer, onClose, isPanel, panel, children } = props;
  const ref = useRef<HTMLDivElement>(null);
  const toldRef = useRef(onClose);
  useEffect(() => {
    toldRef.current = onClose;
  }, [onClose]);
  useEffect(() => {
    if (ref.current === null) return undefined;
    const close = openMenuUnder(ref.current, button, {
      isPanel,
      from,
      onClose: () => toldRef.current(),
    });
    closer.hold(close);
    return () => {
      closer.hold(undefined);
      close();
    };
  }, [button, from, isPanel, closer]);
  const name = button.title;
  return (
    <div {...MANUAL} ref={ref} className={p['popup']}>
      {isPanel ? (
        // Only items may be in a `menu`: it is one part of the panel
        <MenuBody role="dialog" aria-label={name} tabIndex={-1} className={p['list']}>
          {isNone(panel) ? null : <div className={s['panel']}>{panel}</div>}
          {isNone(children) ? null : (
            <div role="menu" aria-label={name} className={m['menu-list']}>
              {children}
            </div>
          )}
        </MenuBody>
      ) : (
        <MenuBody aria-label={name} className={p['list']}>
          {children}
        </MenuBody>
      )}
    </div>
  );
}
