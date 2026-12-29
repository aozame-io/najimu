/** @jsxImportSource preact */
import { LOGO_PATH } from '../logo';
import { homeOf, type Page } from './page';

/** 上のバーの、トップページへのリンク */
export function Logo({ page }: { page: Pick<Page, 'base' | 'code'> }) {
  return (
    <a class="g-home" href={homeOf(page)}>
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path d={LOGO_PATH} />
      </svg>
      Najimu
    </a>
  );
}
