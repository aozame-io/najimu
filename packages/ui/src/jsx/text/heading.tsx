/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { safeProps, type SafeProps } from '#core/internal';

import { cx } from '../../shared/dom';

import s from './heading.module.css';

export type HeadingProps = SafeProps<'h1'> & {
  /** Where it is in the outline: one `1` a page, and none skipped. The size follows from it. */
  level: 1 | 2 | 3 | 4;
};

/** The title of a page or a part of it. */
export function Heading({ level, className, children, ...props }: HeadingProps) {
  const title = {
    ...safeProps(props),
    className: cx(s['heading'], level !== 3 && s[`is-${level}`], className),
  };
  if (level === 1) return <h1 {...title}>{children}</h1>;
  if (level === 2) return <h2 {...title}>{children}</h2>;
  if (level === 3) return <h3 {...title}>{children}</h3>;
  return <h4 {...title}>{children}</h4>;
}
