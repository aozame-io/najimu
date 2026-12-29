/** @jsxImportSource #jsx */
import { GOODS, type Good } from './goods';

import s from './orders.module.css';

export function Picture({ of }: { of: Good }) {
  const { ground, picture } = GOODS[of];
  return (
    <svg className={s['picture']} viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" fill={ground} />
      {picture}
    </svg>
  );
}
