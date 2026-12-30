/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { safeProps, type SafeProps } from '#core/internal';
import type { ReactNode } from '#jsx';

import { cx } from '../../shared/dom';
import type { Size } from '../../shared/look';
import { ariaBool } from '../lib/aria';

import s from './pictureCard.module.css';

export type PictureCardProps = Omit<
  SafeProps<'button'>,
  'title' | 'aria-current' | 'aria-pressed'
> & {
  /** What it looks like: an `<img alt="">`, an `<svg>`. Screen readers hear only the words. */
  picture: ReactNode;
  /** Its name, below the picture. */
  title: ReactNode;
  /** A second line, smaller: when it was changed, how many pages it has. */
  children?: ReactNode;
  /** The shape of the picture, its width by its height: `4 / 3`. `16 / 9`, unless it is given. */
  ratio?: number;
  /** The one that is shown or worked on now. */
  current?: boolean | undefined;
  /** On or off, for one that stays chosen. Leave it out for one that only does something. */
  pressed?: boolean | undefined;
  /** `s` for a narrow place, up to about 160px: smaller words, and less space around them. */
  size?: Extract<Size, 's' | 'm'> | undefined;
};

/**
 * A picture with its name below, all of which can be pressed: a template, a slide, a theme. Put them in
 * a `Grid`. To choose one in a form use `ChoiceCard`.
 */
export function PictureCard({
  picture,
  title,
  children,
  ratio = 16 / 9,
  current = false,
  pressed,
  size,
  className,
  ...props
}: PictureCardProps) {
  return (
    <button
      type="button"
      {...safeProps(props)}
      className={cx(s['card'], size === 's' && s['is-s'], className)}
      aria-current={current ? 'true' : undefined}
      aria-pressed={pressed === undefined ? undefined : ariaBool(pressed)}
    >
      <span className={s['picture']} style={{ aspectRatio: String(ratio) }} aria-hidden="true">
        {picture}
      </span>
      <span className={s['words']}>
        <span className={s['title']}>{title}</span>
        {children === undefined ? null : <span className={s['more']}>{children}</span>}
      </span>
    </button>
  );
}
