/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { safeProps, type SafeProps } from '#core/internal';
import type { ReactNode } from '#jsx';

import { Icon, type IconLike } from '../icons/icon';
import { ariaBool } from '../lib/aria';
import { lookOf, type LookProps } from '../lib/look';

import s from './rowButton.module.css';

export type RowButtonProps = Omit<
  SafeProps<'button'>,
  'title' | 'className' | 'style' | 'aria-current' | 'aria-pressed'
> &
  LookProps & {
    /** The name of what the row stands for. */
    title: ReactNode;
    /** A second line, smaller: when it was changed, how much is in it. */
    children?: ReactNode;
    /** Before the words: an icon or a small picture. */
    icon?: IconLike;
    /** The one that is shown or worked on now. */
    current?: boolean | undefined;
    /** On or off, for a row that stays pressed. Leave it out for one that only does something. */
    pressed?: boolean | undefined;
    /** Ends a long title and second line with dots. Left out, they go on in the next line. */
    truncate?: boolean;
    /** Buttons of their own at the end of the row: an `IconButton`, a `Menu`. */
    actions?: ReactNode;
  };

/**
 * A row that can be pressed, as wide as its place: a layer, a comment, a file. In a `List` for many of
 * them. Rows that lead to pages are a `NavList`.
 */
export function RowButton({
  title,
  children,
  icon,
  current = false,
  pressed,
  truncate = false,
  actions,
  size,
  accent,
  className,
  style,
  ...props
}: RowButtonProps) {
  return (
    <div {...lookOf(s['row'], { size, accent, className, style })} data-row-button="">
      <button
        type="button"
        {...safeProps(props)}
        className={s['press']}
        title={truncate && typeof title === 'string' ? title : undefined}
        aria-current={current ? 'true' : undefined}
        aria-pressed={pressed === undefined ? undefined : ariaBool(pressed)}
      >
        {icon === undefined ? null : <Icon name={icon} />}
        <span className={s['words']} data-truncate={truncate ? '' : undefined}>
          <span className={s['title']}>{title}</span>
          {children === undefined ? null : <span className={s['more']}>{children}</span>}
        </span>
      </button>
      {actions === undefined ? null : <span className={s['actions']}>{actions}</span>}
    </div>
  );
}
