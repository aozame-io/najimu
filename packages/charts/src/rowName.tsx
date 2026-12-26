/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { safeHref } from '#core/internal';

import s from './rowName.module.css';

/** The name of a row or a field, as a link where it has a page. */
export function RowName({ name, href }: { name: string; href: string | undefined }) {
  return href === undefined ? (
    <span className={s['name']}>{name}</span>
  ) : (
    <a className={s['name']} {...safeHref(href)}>
      {name}
    </a>
  );
}
