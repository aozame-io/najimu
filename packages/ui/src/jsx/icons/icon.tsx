/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import type { Icon as Drawing } from '#icons';
import type { ReactElement } from '#jsx';

import { cx } from '../../shared/dom';

import s from '../../shared/icons.module.css';

/** An icon of `@najimu/icons` or of any other set: `<SearchIcon />`. */
export type IconLike = ReactElement;

export type IconProps = {
  /** One that somebody gave, or a component of `@najimu/icons` itself: `name={CheckIcon}`. */
  name: IconLike | Drawing;
  /** The sizes are tokens (`--najimu-icon-*`). */
  size?: 's' | 'm' | 'l';
};

/**
 * An icon as large as our icons are, in the color of the text. For our own components: an app puts
 * `<SearchIcon />` where it wants one.
 */
export function Icon({ name, size = 'm' }: IconProps) {
  if (typeof name === 'function') {
    const Given = name;
    return <Given className={cx(s['icon'], s[`is-${size}`])} />;
  }
  return (
    <span className={cx(s['given'], s[`is-${size}`])} aria-hidden="true">
      {name}
    </span>
  );
}
