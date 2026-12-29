/** The main places of the site: in the bar on top, and at the head of the menu in a narrow window. */
import { topOf, type Page } from './page';
import { languageOf, type Site } from './site';

type ShownPlace = { title: string; href: string; current: boolean };

export function placesOf(site: Site, page: Page): ShownPlace[] {
  const { base, code, guide, path, isFront } = page;
  const language = languageOf(site, code);
  const places = (guide === undefined ? undefined : language.guides[guide]) ?? language.places;
  // All pages are below it
  const top = topOf(page).slice(base.length);
  // `components/` is there on all pages in its folder
  const at = places.findIndex(
    ({ href, isPage }) =>
      isPage && (href === path || (/[^/]\/$/u.test(href) && href !== top && path.startsWith(href))),
  );
  // The first page stands for all the others, but not for the top page
  const current = at === -1 && !isFront ? places.findIndex(({ isPage }) => isPage) : at;
  return places.map(({ title, href }, i) => ({
    title,
    href: /^[a-z][\w+.-]*:/iu.test(href) ? href : base + href,
    current: i === current,
  }));
}
