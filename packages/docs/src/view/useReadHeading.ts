/** The id of the heading that is being read, for the mark in the list of headings. */
import { useEffect, useState } from 'preact/hooks';

import { ARTICLE } from './page';

export function useReadHeading(path: string): string | undefined {
  const [at, setAt] = useState<string>();
  useEffect(() => {
    const titles = [...document.querySelectorAll(`#${ARTICLE} :is(h2, h3)[id]`)];
    const read = (): void => {
      // The last one that went under the bar on top. At the end of the page, the last of all
      const page = document.documentElement;
      const isEnd =
        page.scrollTop > 0 && page.scrollTop + page.clientHeight >= page.scrollHeight - 2;
      const passed = titles.filter((title) => title.getBoundingClientRect().top < 120);
      setAt((isEnd ? titles : passed).at(-1)?.id);
    };
    read();
    addEventListener('scroll', read, { passive: true });
    return () => removeEventListener('scroll', read);
  }, [path]);
  return at;
}
