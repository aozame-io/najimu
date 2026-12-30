/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { safeProps, type SafeProps } from '#core/internal';

import { cx } from '../../shared/dom';
import { Icon, type IconLike } from '../icons/icon';
import { ariaBool } from '../lib/aria';
import { lookOf, type Look } from '../lib/look';
import { command } from '../overlays/commandFor';

import s from '../../shared/button.module.css';

/** How much it stands out: a block of ink, a thin line around it, or its words alone. */
export type ButtonEmphasis = 'strong' | 'normal' | 'quiet';

type ButtonLook = Look & {
  /**
   * `strong`: the one thing to do here, at most once in a view. `quiet`: for a bar, a row, or beside a
   * more important one.
   */
  emphasis?: ButtonEmphasis | undefined;
  /**
   * `danger`: it takes something away. The button that asks first is `normal` or `quiet`, only the
   * last one, which does it, is `strong`.
   */
  tone?: 'neutral' | 'danger' | undefined;
};

const baseClass = ({ emphasis = 'normal', tone = 'neutral' }: ButtonLook): string | undefined =>
  cx(s['btn'], emphasis !== 'normal' && s[`is-${emphasis}`], tone === 'danger' && s['is-danger']);

export type ButtonProps = SafeProps<'button'> &
  ButtonLook & {
    /** The id of a `Dialog` to open. The browser does it, so it works without client JavaScript. */
    opens?: string;
    /** The id of a `Dialog` to close, in the same way. */
    closes?: string;
    /**
     * What it does is going on: it turns, and another press does nothing. It keeps the focus, which a
     * `disabled` one loses.
     */
    busy?: boolean;
  };

/** A press that does nothing, and does not send the form either. */
const ignore = (e: { preventDefault: () => void }): void => e.preventDefault();

/** What a button that waits is given over its own. */
const BUSY = { 'aria-busy': 'true', 'aria-disabled': 'true', onClick: ignore } as const;

/** A button with a label. In a form that it should send, give it `type="submit"`. */
export function Button({
  emphasis = 'normal',
  tone = 'neutral',
  size,
  accent,
  className,
  style,
  opens,
  closes,
  busy = false,
  ...props
}: ButtonProps) {
  const base = cx(baseClass({ emphasis, tone }), busy && s['is-busy']);
  return (
    <button
      type="button"
      {...command(opens, closes)}
      {...safeProps(props)}
      {...(busy ? BUSY : {})}
      {...lookOf(base, { size, accent, className, style })}
    />
  );
}

export type ButtonLinkProps = SafeProps<'a'> &
  ButtonLook & { /** The address it goes to. */ href: string };

/** A link that looks like a button: it leads somewhere, where a `Button` does something. */
export function ButtonLink({
  emphasis = 'normal',
  tone = 'neutral',
  size,
  accent,
  className,
  style,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <a
      {...safeProps(props)}
      {...lookOf(baseClass({ emphasis, tone }), { size, accent, className, style })}
    >
      {children}
    </a>
  );
}

export type IconButtonProps = Omit<SafeProps<'button'>, 'children'> &
  Look & {
    icon: IconLike;
    /** The accessible name and the tooltip. */
    label: string;
    /** On or off, for one that stays pressed. Leave it out for one that only does something. */
    pressed?: boolean | undefined;
    /** The id of a `Dialog` or a `Drawer` to open, as in `Button`. */
    opens?: string;
    /** The id of one to close. */
    closes?: string;
    /** What it does is going on: it turns, and another press does nothing. As in `Button`. */
    busy?: boolean;
  };

/** A small button with only an icon, inside a row or a table. */
export function IconButton({
  icon,
  label,
  pressed,
  size,
  accent,
  className,
  style,
  opens,
  closes,
  busy = false,
  ...props
}: IconButtonProps) {
  return (
    <button
      type="button"
      {...command(opens, closes)}
      title={label}
      aria-label={label}
      aria-pressed={pressed === undefined ? undefined : ariaBool(pressed)}
      {...safeProps(props)}
      {...(busy ? BUSY : {})}
      {...lookOf(cx(s['icon-btn'], pressed !== undefined && s['is-toggle'], busy && s['is-busy']), {
        size,
        accent,
        className,
        style,
      })}
    >
      <Icon name={icon} />
    </button>
  );
}
