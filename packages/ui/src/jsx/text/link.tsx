/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { safeProps, type SafeProps } from '#core/internal';

import { lookOf, type Look } from '../lib/look';

import s from './link.module.css';

export type LinkProps = SafeProps<'a'> &
  Pick<Look, 'accent'> & { /** The address it goes to. */ href: string };

/** A link in a text or a list. One that starts something important may be a `ButtonLink`. */
export function Link({ accent, className, style, children, ...props }: LinkProps) {
  return (
    <a {...safeProps(props)} {...lookOf(s['link'], { accent, className, style })}>
      {children}
    </a>
  );
}
