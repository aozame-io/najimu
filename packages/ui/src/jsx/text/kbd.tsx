/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import type { ReactNode } from '#jsx';

import s from '../../shared/kbd.module.css';

/** A keyboard shortcut, next to what it does. */
export function Kbd({ children }: { /** The keys: `⌘ K`. */ children?: ReactNode }) {
  return (
    <kbd className={s['kbd']} dir="ltr">
      {children}
    </kbd>
  );
}
