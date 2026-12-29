/** @jsxImportSource preact */
import { safeHref } from '@najimu/core/preact/internal';

import { topOf, type Page } from './page';
import { aboutOf, useSite } from './site';

/** The link to the top page, of the guide where there are several. */
export function Logo({ page }: { page: Pick<Page, 'base' | 'code' | 'guide'> }) {
  const { site } = useSite();
  const { logo } = site;
  return (
    <a class="g-home" {...safeHref(topOf(page))}>
      {logo === '' ? null : (
        // oxlint-disable-next-line react/no-danger -- the file of the project's own logo, read while building
        <span class="g-logo" aria-hidden="true" dangerouslySetInnerHTML={{ __html: logo }} />
      )}
      <span>{aboutOf(site, page).name}</span>
    </a>
  );
}
