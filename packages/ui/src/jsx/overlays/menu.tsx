/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { safeHref, safeProps, type SafeProps } from '#core/internal';
import { CheckIcon } from '#icons';
import { useEffect, useRef, type ReactNode } from '#jsx';

import { checkedOf, cx } from '../../shared/dom';
import { holdMenu } from '../../shared/keys';
import { Icon, type IconLike } from '../icons/icon';
import { ariaBool } from '../lib/aria';
import { Kbd } from '../text/kbd';
import { command } from './commandFor';

import s from '../../shared/menu.module.css';
import m from '../../shared/motion.module.css';

/** What a menu opens from: the button and the `MenuBody`, which is placed below it. */
export function MenuAnchor({ className, ...props }: SafeProps<'div'>) {
  return <div {...safeProps(props)} className={cx(s['menu'], className)} />;
}

/**
 * The box of a popup menu. Whoever opens it places it and sets `hidden`. A box of checkboxes and
 * fields, as in `ToolMenu`, is a labelled `group`: a `menu` may only hold menu items.
 */
export function MenuBody({ className, ...props }: SafeProps<'div'>) {
  return (
    <div role="menu" {...safeProps(props)} className={cx(s['menu-body'], m['pops'], className)} />
  );
}

export type MenuItemProps = {
  title: string;
  onClick?: () => void;
  /** The id of a `Dialog` to open, as in `Button`. */
  opens?: string | undefined;
  /** Where it leads: it is a link then, which can also be opened in a new tab. Without `checked`. */
  href?: string | undefined;
  /** `danger`: it takes something away. Put it last, after a `MenuSeparator`. */
  tone?: 'neutral' | 'danger' | undefined;
  /** It cannot be chosen now, and the keys pass it by. Say why in another place. */
  disabled?: boolean | undefined;
  /** Makes it a toggle, with a check mark while it is on. */
  checked?: boolean | undefined;
  icon?: IconLike | undefined;
  /** The shortcut, already formatted for the platform. */
  keys?: string | undefined;
};

/** A link is chosen with Enter only. In a menu, Space chooses too. */
function pressWithSpace(e: { key: string; currentTarget: unknown; preventDefault: () => void }) {
  if (e.key !== ' ' || !(e.currentTarget instanceof HTMLElement)) return;
  e.preventDefault(); // else the page scrolls
  e.currentTarget.click();
}

/** One action of a menu, or with `href` a page that it leads to. */
export function MenuItem(props: MenuItemProps) {
  const { title, onClick, opens, href, tone = 'neutral', disabled = false } = props;
  const { checked, icon, keys } = props;
  const className = cx(s['menu-item'], tone === 'danger' && s['is-danger']);
  const press = onClick === undefined ? {} : { onClick };
  const inside = (
    <>
      {icon === undefined ? (
        <span className={s['menu-check']}>
          {checked === true ? <Icon name={CheckIcon} /> : null}
        </span>
      ) : (
        <Icon name={icon} />
      )}
      <span className={s['menu-title']}>{title}</span>
      {keys === undefined ? null : <Kbd>{keys}</Kbd>}
    </>
  );
  // A link that is off is none: a button can say that it is
  if (href !== undefined && !disabled)
    return (
      <a
        {...safeHref(href)}
        className={className}
        role="menuitem"
        tabIndex={0}
        onKeyDown={pressWithSpace}
        {...press}
      >
        {inside}
      </a>
    );
  return (
    <button
      className={className}
      type="button"
      {...command(opens)}
      role={checked === undefined ? 'menuitem' : 'menuitemcheckbox'}
      aria-checked={checked === undefined ? undefined : ariaBool(checked)}
      disabled={disabled}
      {...press}
    >
      {inside}
    </button>
  );
}

/** A line between groups of menu items. */
export function MenuSeparator() {
  return <hr className={s['menu-sep']} />;
}

export type MenuCheckboxProps = {
  title: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

/**
 * A row of a `ToolMenu` that holds a checkbox. Not exported: in a menu, a `MenuItem` with `checked`
 * turns something on and off.
 */
export function MenuCheckbox({ title, checked, onChange }: MenuCheckboxProps) {
  return (
    <label className={s['menu-item']}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e: { target: EventTarget | null }) => onChange(checkedOf(e))}
      />
      {title}
    </label>
  );
}

export type MenuFieldProps = {
  /** Shown before the field, and its name. */
  label: string;
  /** The field: a `Select`, for example. */
  children: ReactNode;
};

/**
 * A row with a field and its label before it, below the checkboxes of a `ToolMenu`. It is not for
 * a `Menu`, which may only hold `MenuItem`s.
 */
export function MenuField({ label, children }: MenuFieldProps) {
  return (
    <label className={s['menu-item']}>
      <span className={s['menu-title']}>{label}</span>
      {children}
    </label>
  );
}

export type MenuDetailsProps = {
  /** Lays the list over the page, lined up with this side of the button. Left out, the CSS places it. */
  floats?: 'start' | 'end';
  /** The `<summary>`, which is the button, and a `MenuBody`. */
  children: ReactNode;
};

/**
 * `<details>` as a menu: its `<summary>` opens it; Escape, a click elsewhere and Tab close it. With
 * `floats` the list lies over the page, so that a box that scrolls, such as a table, does not cut it off.
 */
export function MenuDetails({ floats, children }: MenuDetailsProps) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => (ref.current === null ? undefined : holdMenu(ref.current, floats)), [floats]);
  return (
    <details ref={ref} className={s['menu']}>
      {children}
    </details>
  );
}
