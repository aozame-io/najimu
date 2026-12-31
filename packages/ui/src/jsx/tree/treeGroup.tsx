/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import type { ReactNode } from '#jsx';

import s from './treeItems.module.css';

/** What is in an open item. A component, because Preact goes through the same element again otherwise. */
export function Group({ children }: { children: ReactNode }) {
  return (
    <li role="none">
      <ul className={s['tree']} role="none">
        {children}
      </ul>
    </li>
  );
}
