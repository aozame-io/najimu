/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { safeProps, type SafeProps } from '#core/internal';
import type { ReactNode } from '#jsx';

import { cx } from '../../src/dom';
import { Icon, type IconLike } from '../icons/icon';
import { ariaBool } from '../lib/aria';
import { command } from '../overlays/commandFor';
import { MenuBody, MenuCheckbox, MenuDetails } from '../overlays/menu';

import s from '../../src/toolbar.module.css';

type MenuItem = { id: string; title: string; checked: boolean };

export type ToolProps = SafeProps<'button'> & {
  /** Highlights a tool that has no `aria-pressed`: one that opens a menu, while something in it is on. */
  active?: boolean;
};

/** A button of a bar, for what `ToolButton` has no prop for. Pressed, it is highlighted. */
export function Tool({ active = false, className, ...props }: ToolProps) {
  return (
    <button
      type="button"
      data-on={active ? '' : undefined}
      {...safeProps(props)}
      className={cx(s['tool'], active && s['is-active'], className)}
    />
  );
}

export type ToolButtonProps = {
  icon: IconLike;
  /** The accessible name and the tooltip, with the shortcut: `Zoom in [⌥ +]`. */
  label: string;
  onClick?: (() => void) | undefined;
  /** The id of a `Dialog` or a `Drawer` to open, as in `Button`. */
  opens?: string;
  /** The id of one to close. */
  closes?: string;
  /** On or off, for a tool that stays pressed. Leave it out for one that only does something. */
  pressed?: boolean | undefined;
  disabled?: boolean;
  className?: string | undefined;
};

/** A button of a bar with only an icon. */
export function ToolButton({
  icon,
  label,
  onClick,
  opens,
  closes,
  pressed,
  disabled = false,
  className,
}: ToolButtonProps) {
  return (
    <Tool
      {...command(opens, closes)}
      title={label}
      aria-label={label}
      aria-pressed={pressed === undefined ? undefined : ariaBool(pressed)}
      disabled={disabled}
      className={className}
      onClick={() => onClick?.()}
    >
      <Icon name={icon} size="l" />
    </Tool>
  );
}

export type ToolLinkProps = SafeProps<'a'> & {
  icon: IconLike;
  /** The accessible name and the tooltip. */
  label: string;
  href: string;
};

/** A link of a bar with only an icon: it leads somewhere, where a `ToolButton` does something. */
export function ToolLink({ icon, label, className, ...props }: ToolLinkProps) {
  return (
    <a title={label} aria-label={label} {...safeProps(props)} className={cx(s['tool'], className)}>
      <Icon name={icon} size="l" />
    </a>
  );
}

/** A line between groups of tools with different roles. */
export function ToolSeparator() {
  return <span className={s['sep']} />;
}

export type ToolMenuProps = {
  icon: IconLike;
  label: string;
  items: readonly MenuItem[];
  onToggle: (id: string, checked: boolean) => void;
  disabled?: boolean;
  /** Below the checkboxes: `MenuField`s. */
  children?: ReactNode;
};

/** A button of a bar that opens a list of checkboxes. */
export function ToolMenu({
  icon,
  label,
  items,
  onToggle,
  disabled = false,
  children,
}: ToolMenuProps) {
  const isOn = items.some((item) => item.checked);
  return (
    <MenuDetails>
      <summary
        className={cx(s['tool'], isOn && s['is-active'])}
        title={label}
        aria-label={label}
        data-on={isOn ? '' : undefined}
        aria-disabled={disabled ? 'true' : undefined}
        onClick={(e: { preventDefault: () => void }) => {
          if (disabled) e.preventDefault();
        }}
      >
        <Icon name={icon} size="l" />
      </summary>
      <MenuBody role="group" aria-label={label} className={s['popup']}>
        {items.map(({ id, title, checked }) => (
          <MenuCheckbox
            key={id}
            title={title}
            checked={checked}
            onChange={(on) => onToggle(id, on)}
          />
        ))}
        {children}
      </MenuBody>
    </MenuDetails>
  );
}
