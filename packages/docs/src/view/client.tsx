/** @jsxImportSource preact */
/** What runs first in the browser: it brings the HTML of the build to life. The build writes the script that calls it. */
// The tokens before the components: after them, light colors would come over those of a dark device
import '@najimu/theme/styles.css';
import { hydrate, render, type ComponentChildren } from 'preact';

import { Guide } from './guide';
import { readPage } from './navigation';
import { NotFound } from './notFound';
import { NOT_FOUND, ROOT } from './page';
import { SiteProvider, type Site, type Slots } from './site';

// The classes of the text (../build/markdown.ts)
import '../../../markdown/src/markdown.module.css';
import './frame.css';
import './guide.css';

export function start(site: Site, slots: Slots): void {
  const root = document.querySelector<HTMLElement>(`#${ROOT}`);
  if (root === null) return;
  const within = (children: ComponentChildren) => (
    <SiteProvider value={{ site, slots }}>{children}</SiteProvider>
  );
  const base = document.body.dataset[NOT_FOUND];
  if (base === undefined) {
    hydrate(within(<Guide first={readPage(document)} />), root);
    return;
  }
  const parts = location.pathname.split('/');
  const language =
    site.languages.find(({ code }) => code !== undefined && parts.includes(code)) ??
    site.languages[0];
  document.documentElement.lang = language?.lang ?? '';
  // Not what the build drew: it may be in another language
  root.replaceChildren();
  render(within(<NotFound base={base} code={language?.code} />), root);
}
