/**
 * A page in the same language takes only the place of the text: the menu stays where it was scrolled, with its open
 * sections.
 *
 * The Navigation API of the browser does the history, the place to go back to, the focus and the stopping of what is no
 * longer wanted. Without it, and when anything fails, the page opens as any other.
 */
import { ARTICLE, DATA, type Page } from './page';

export type Shown = { page: Page; html: string };

/** Reads the values and the text from the HTML of a page. */
export function readPage(from: Document): Shown {
  const data = from.querySelector(`#${DATA}`)?.textContent;
  const article = from.querySelector(`#${ARTICLE}`);
  if (data === undefined || article === null) throw new Error('not a page of the guide');
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the same build wrote it
  return { page: JSON.parse(data) as Page, html: article.innerHTML };
}

/** The script. When the site was published again it is another one, which would not fit the new text. */
const scriptOf = (from: Document): string | null | undefined =>
  from.querySelector('script[type="module"]')?.getAttribute('src');

/** Whether the frame can stay: for the pages in the menu, and the one that is open. */
export function isNear({ base, path, toc, isFront }: Page, url: URL): boolean {
  if (url.origin !== location.origin || !url.pathname.startsWith(base)) return false;
  // The frame of a front page is another one
  if (isFront || url.search !== '') return false;
  const to = url.pathname.slice(base.length);
  return to === path || toc.some(({ items }) => items.some((item) => item.path === to));
}

const hrefs = (page: Document): string[] =>
  Array.from(
    page.querySelectorAll('link[rel="stylesheet"]'),
    (link) => link.getAttribute('href') ?? '',
  );

/** Adds the CSS that only the next page has. What the last one had does no harm. */
async function addStyles(from: Document): Promise<void> {
  const known = new Set(hrefs(document));
  await Promise.all(
    hrefs(from)
      .filter((href) => !known.has(href))
      .map(
        (href) =>
          new Promise((resolve) => {
            const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href });
            // The text can be read without it
            link.addEventListener('load', resolve);
            link.addEventListener('error', resolve);
            document.head.append(link);
          }),
      ),
  );
}

/** `show` is done when it is drawn: then the browser sets the place and the focus. */
export function followLinks(current: () => Page, show: (next: Shown) => Promise<void>): void {
  if (!('navigation' in globalThis)) return;
  navigation.addEventListener('navigate', (e) => {
    const url = new URL(e.destination.url);
    const isPage = e.canIntercept && !e.hashChange && e.downloadRequest === null;
    if (!isPage || e.formData !== null || e.navigationType === 'reload') return;
    if (!isNear(current(), url)) return;
    e.intercept({
      async handler() {
        try {
          const response = await fetch(url, { signal: e.signal });
          if (!response.ok) throw new Error(String(response.status));
          const next = new DOMParser().parseFromString(await response.text(), 'text/html');
          if (scriptOf(next) !== scriptOf(document)) throw new Error('published again');
          const shown = readPage(next);
          await addStyles(next);
          document.title = next.title;
          await show(shown);
        } catch (error) {
          if (e.signal.aborted) throw error;
          location.reload();
        }
      },
    });
  });
}
