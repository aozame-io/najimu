/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useEffect, useRef, type ReactNode } from '#jsx';

import { MenuBody } from '../overlays/menu';
import { openMenuUnder } from '../overlays/menuAt';
import { MANUAL } from '../overlays/popup';

import s from '../overlays/contextMenu.module.css';

export type RowMenuProps = {
  /** The one on the row that was pressed. */
  button: HTMLElement;
  /** Closes it, for the button. */
  closeRef: { current: (() => void) | undefined };
  onClose: () => void;
  children: ReactNode;
};

/** The open menu of a row of a tree. Not in the row, whose words and keys are its own. */
export function RowMenu({ button, closeRef, onClose, children }: RowMenuProps) {
  const ref = useRef<HTMLDivElement>(null);
  const toldRef = useRef(onClose);
  useEffect(() => {
    toldRef.current = onClose;
  }, [onClose]);
  useEffect(() => {
    if (ref.current === null) return undefined;
    const close = openMenuUnder(ref.current, button, () => toldRef.current());
    closeRef.current = close;
    return () => {
      closeRef.current = undefined;
      close();
    };
  }, [button, closeRef]);
  return (
    <div {...MANUAL} ref={ref} className={s['popup']}>
      <MenuBody aria-label={button.title} className={s['list']}>
        {children}
      </MenuBody>
    </div>
  );
}
