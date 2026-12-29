/** The pages that a component or `hero` draws. There is no Markdown of them, so what an AI reads links to the page itself. */
import { posix } from 'node:path';

import type { Docs } from '../config';
import { outsideCode } from '../llms';
import { siteHref, translationOf } from '../pages';
import { isHero } from './home';
import { frontmatter } from './markdown';

/** `text` is the page as written, that of the original where it has no translation. */
export const isFront = (docs: Docs, file: string, text: string): boolean => {
  const source = translationOf(docs, file)?.source ?? file;
  return (
    docs.pages[source.replace(/\.md$/u, '')] !== undefined || isHero(frontmatter(text).data['hero'])
  );
};

/** Those that the text of a page links to. */
export async function frontsIn(
  docs: Docs,
  page: string,
  text: string,
  read: (file: string) => Promise<string | undefined>,
): Promise<ReadonlySet<string>> {
  const files = Array.from(text.matchAll(/\]\((?<path>[^\s()#]+\.md)[)#]/gu), ({ groups }) => {
    const href = groups?.['path'] ?? '';
    const to = siteHref(docs, page, href) ?? href;
    return /^(?:[a-z][\w+.-]*:|\/)/iu.test(to) ? [] : [posix.join(posix.dirname(page), to)];
  });
  const found = await Promise.all(
    [...new Set(files.flat())].map(async (file) => {
      const own = (await read(file)) ?? (await read(translationOf(docs, file)?.source ?? file));
      return own !== undefined && isFront(docs, file, own) ? [file] : [];
    }),
  );
  return new Set(found.flat());
}

/** The links between the pages as Markdown that lead to none. `texts` are by their files on the site. */
export function deadMarkdown(
  texts: ReadonlyMap<string, string>,
  home: string,
): { page: string; href: string }[] {
  return [...texts].flatMap(([page, text]) =>
    outsideCode(text).flatMap((part) =>
      Array.from(part.matchAll(/\]\((?<href>[^\s()#]+\.md)[)#]/gu), ({ groups }) => {
        const href = groups?.['href'] ?? '';
        return href.startsWith(home) && !texts.has(href.slice(home.length)) ? [{ page, href }] : [];
      }).flat(),
    ),
  );
}
