/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { ChevronRightIcon } from '#icons';
import { useEffect, useRef, type ReactNode } from '#jsx';

import { cx } from '../../shared/dom';
import { Icon, type IconLike } from '../icons/icon';
import { MenuBody } from './menu';
import { MANUAL } from './popup';
import { holdSubMenu } from './subMenuAt';

import m from '../../shared/menu.module.css';
import s from './subMenu.module.css';

export type SubMenuProps = {
  /** The words of the item. */
  title: string;
  /** Before the words. */
  icon?: IconLike | undefined;
  /** It cannot be opened now, and the keys pass it by. Say why in another place. */
  disabled?: boolean | undefined;
  /** `MenuItem`s and `MenuSeparator`s, and a `SubMenu` where it has to be. */
  children: ReactNode;
};

/**
 * An item of a `Menu` or a `ContextMenu` that opens more items beside it: `Move to`, `Export as`. The
 * right arrow goes in, the left one and Escape come back. One level is enough for most: each more is
 * harder to hit.
 */
export function SubMenu({ title, icon, disabled = false, children }: SubMenuProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => (ref.current === null ? undefined : holdSubMenu(ref.current)), []);
  return (
    <div ref={ref} className={s['sub']} role="none">
      <button
        className={m['menu-item']}
        type="button"
        role="menuitem"
        aria-haspopup="menu"
        aria-expanded="false"
        disabled={disabled}
      >
        {icon === undefined ? <span className={m['menu-check']} /> : <Icon name={icon} />}
        <span className={m['menu-title']}>{title}</span>
        <span className={s['arrow']}>
          <Icon name={ChevronRightIcon} size="s" />
        </span>
      </button>
      <MenuBody {...MANUAL} aria-label={title} className={cx(s['list'])}>
        {children}
      </MenuBody>
    </div>
  );
}
