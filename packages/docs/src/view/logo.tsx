/** @jsxImportSource preact */
import { safeHref } from '@najimu/core/preact/internal';

import { homeOf, type Page } from './page';
import { useSite } from './site';

/** The link to the top page. */
export function Logo({ page }: { page: Pick<Page, 'base' | 'code'> }) {
  const { name, logo } = useSite().site;
  return (
    <a class="g-home" {...safeHref(homeOf(page))}>
      {logo === '' ? null : (
        // oxlint-disable-next-line react/no-danger -- the file of the project's own logo, read while building
        <span class="g-logo" aria-hidden="true" dangerouslySetInnerHTML={{ __html: logo }} />
      )}
      {name}
    </a>
  );
}
