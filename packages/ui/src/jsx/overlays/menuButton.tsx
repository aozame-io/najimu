/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useEffect, useId, useRef, useState, type ReactNode } from '#jsx';

import { cx } from '../../shared/dom';
import { focusMenu, placePopup } from '../../shared/keys';
import { sizeClass, type Size } from '../../shared/look';
import { Icon, type IconLike } from '../icons/icon';
import { MenuBody, MenuDetails, type MenuDetailsProps } from './menu';

import b from '../../shared/button.module.css';
import m from '../../shared/menu.module.css';
import s from './menuButton.module.css';

export type MenuProps = Pick<MenuDetailsProps, 'open' | 'onOpenChange'> & {
  /** The text of the button. */
  label: string;
  /** Shown in place of the label, which becomes the accessible name and the tooltip. */
  icon?: IconLike | undefined;
  /** The side of the button that the list lines up with. */
  align?: 'start' | 'end';
  /** `s` makes the button and the items lower, for a narrow bar. A finger gets higher ones. */
  size?: Size | undefined;
  /**
   * Words above the items, on what they are about: how a test went. Nothing to press, which the arrow keys
   * would not reach: for that use a `Popover`.
   */
  header?: ReactNode;
  /**
   * `MenuItem`s and `MenuSeparator`s. A function is only called when the menu is about to open: for one on
   * each of many rows.
   */
  children: ReactNode | (() => ReactNode);
};

const isMaker = (children: MenuProps['children']): children is () => ReactNode =>
  typeof children === 'function';

/**
 * A button that opens a list of actions. An action closes it; an item with `checked` leaves it open.
 * Arrows, Home, End and letters move in it; Escape, Tab or a click elsewhere closes it.
 */
export function Menu(props: MenuProps) {
  const { label, icon, align = 'start', size, header, open, onOpenChange, children } = props;
  const name = icon === undefined ? undefined : label;
  const headerId = useId();
  const ref = useRef<HTMLElement>(null);
  const [wasNear, setWasNear] = useState(false);
  const isLazy = isMaker(children);
  const isDrawn = !isLazy || wasNear || open === true;
  const draw = (): void => setWasNear(true);
  useEffect(() => {
    // It opened before what is in it was there, as a screen reader can do without a pointer or the focus
    const details = ref.current?.parentElement;
    if (!wasNear || !(details instanceof HTMLDetailsElement) || !details.open) return;
    placePopup(details, align);
    if (ref.current?.matches(':focus-visible') === true) focusMenu(details);
  }, [wasNear, align]);
  const items = isMaker(children) ? isDrawn && children() : children;
  const side = cx(align === 'end' && s['is-end'], sizeClass(size));
  return (
    <MenuDetails
      floats={align}
      open={open}
      onOpenChange={(isOpen) => {
        if (isLazy && isOpen) draw();
        onOpenChange?.(isOpen);
      }}
    >
      <summary
        ref={ref}
        className={cx(icon === undefined ? b['btn'] : b['icon-btn'], sizeClass(size))}
        title={name}
        aria-label={name}
        aria-haspopup="menu"
        // Just before a press or a key opens it
        {...(isLazy && !wasNear ? { onPointerDown: draw, onFocus: draw } : {})}
      >
        {icon === undefined ? label : <Icon name={icon} />}
      </summary>
      {header === undefined ? (
        <MenuBody aria-label={label} className={side}>
          {items}
        </MenuBody>
      ) : (
        // Only items may be in a `menu`: the words are beside it, and describe it
        <MenuBody role="none" className={side}>
          <div id={headerId} className={s['header']}>
            {header}
          </div>
          <div
            role="menu"
            aria-label={label}
            aria-describedby={headerId}
            className={m['menu-list']}
          >
            {items}
          </div>
        </MenuBody>
      )}
    </MenuDetails>
  );
}
