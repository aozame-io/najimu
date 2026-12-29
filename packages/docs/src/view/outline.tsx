/** @jsxImportSource preact */
/** The headings of a page, beside its text or in a drawer. */
import { useEffect } from 'preact/hooks';

import type { Heading } from './page';

/** From here on the outline is beside the text. The same number as in frame.css. */
const WIDE = '(width > 1056px)';

/** Closes the drawer of the outline when the window gets wide: the outline is on the page then. */
export function useOutlineDrawer(): void {
  useEffect(() => {
    const query = matchMedia(WIDE);
    const onChange = (): void => {
      if (query.matches)
        document.querySelector<HTMLDialogElement>('dialog[id$="-aside-drawer"]')?.close();
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
}

/** The rows of the list. `at` is the one that is being read. */
export const outline = (headings: readonly Heading[], at: string | undefined) =>
  headings.map(({ id, text, level }) => ({
    title: level === 3 ? <span class="g-deeper">{text}</span> : text,
    keywords: text,
    href: `#${id}`,
    current: id === at,
  }));
