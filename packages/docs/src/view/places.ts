/** The main places of the site: in the bar on top, and at the head of the menu in a narrow window. */
import type { Page } from './page';
import { languageOf, type Site } from './site';

type ShownPlace = { title: string; href: string; current: boolean };

export function placesOf(site: Site, { base, code, path, isFront }: Page): ShownPlace[] {
  const { places } = languageOf(site, code);
  // `components/` is there on all pages in its folder
  const at = places.findIndex(
    ({ href, isPage }) =>
      isPage &&
      (href === path ||
        (/[^/]\/$/u.test(href) && href !== `${code ?? ''}/` && path.startsWith(href))),
  );
  // The first page stands for all the others, but not for the top page
  const current = at === -1 && !isFront ? places.findIndex(({ isPage }) => isPage) : at;
  return places.map(({ title, href }, i) => ({
    title,
    href: /^[a-z][\w+.-]*:/iu.test(href) ? href : base + href,
    current: i === current,
  }));
}
