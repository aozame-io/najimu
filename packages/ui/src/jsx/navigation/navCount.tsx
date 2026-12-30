/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { cx } from '../../shared/dom';
import { VisuallyHidden } from '../layout/layout';

import s from './navCount.module.css';

/** What the items of a `NavList` and of a `BottomNav` have for a number beside their title. */
export type Counted = {
  /** How many wait there, such as unread messages. Not shown for 0, and `99+` for more than 99. */
  count?: number | undefined;
  /** The same in words, for screen readers: `3 unread messages`. Else they read the number. */
  countLabel?: string | undefined;
};

const MOST = 99;

/** The number at the end of an item, or on the corner of its icon. */
export function NavCount({
  count = 0,
  countLabel,
  onIcon = false,
}: Counted & { onIcon?: boolean }) {
  if (count <= 0) return null;
  return (
    <span className={cx(s['count'], onIcon && s['is-on-icon'])}>
      <span aria-hidden="true">{count > MOST ? `${String(MOST)}+` : count}</span>
      <VisuallyHidden>{`, ${countLabel ?? String(count)}`}</VisuallyHidden>
    </span>
  );
}
