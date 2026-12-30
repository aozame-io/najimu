/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { safeHref } from '#core/internal';
import type { ReactNode } from '#jsx';

import { Icon, type IconLike } from '../icons/icon';
import { NavCount, type Counted } from './navCount';

import s from './bottomNav.module.css';

export type BottomNavItem = Counted & {
  /** One or two words: it is always shown below the icon. */
  title: ReactNode;
  /** The address of the page. */
  href: string;
  icon: IconLike;
  /** The page that is shown. */
  current?: boolean;
};

export type BottomNavProps = {
  /** The name of this part of the page: `Main pages`. */
  label: string;
  /** Two to five places: more do not fit a phone. */
  items: readonly BottomNavItem[];
};

/**
 * The main pages of an app as a bar at the bottom of a phone, where the thumb is. `AppLayout` takes it
 * as `tabs` and shows it in a narrow window only. They are links, so every one works with the keyboard.
 */
export function BottomNav({ label, items }: BottomNavProps) {
  return (
    <nav className={s['bottom-nav']} aria-label={label}>
      <ul>
        {items.map(({ title, href, icon, current = false, count, countLabel }) => (
          <li key={href}>
            <a {...safeHref(href)} aria-current={current ? 'page' : undefined}>
              <Icon name={icon} />
              <span>{title}</span>
              <NavCount count={count} countLabel={countLabel} onIcon />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
