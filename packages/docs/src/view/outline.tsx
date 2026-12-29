/** @jsxImportSource preact */
/** The headings of a page, beside its text or in a drawer. */
import type { Heading } from './page';

/** The rows of the list. `at` is the one that is being read. */
export const outline = (headings: readonly Heading[], at: string | undefined) =>
  headings.map(({ id, text, level }) => ({
    title: level === 3 ? <span class="g-deeper">{text}</span> : text,
    keywords: text,
    href: `#${id}`,
    current: id === at,
  }));
