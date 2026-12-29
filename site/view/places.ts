/** サイトの中の大きな行き先。上のバーと、狭い窓では横のメニューの頭に出す。 */
import { wordsIn } from '../locales';
import { APPS_DIR, CATALOG_DIR } from '../meta';
import { homeOf, type Page } from './page';

type Place = { title: string; href: string; current: boolean };

export function placesOf({ base, code, path, isHome }: Page): Place[] {
  const { nav } = wordsIn(code);
  const own = homeOf({ base, code });
  const at = `${base}${path}`;
  const components = `${own}components/`;
  const [guide, icons] = [`${own}introduction`, `${own}icons`];
  const isPart = at.startsWith(components) || at === icons || isHome;
  return [
    { title: nav.guide, href: guide, current: !isPart },
    { title: nav.components, href: components, current: at.startsWith(components) },
    { title: nav.icons, href: icons, current: at === icons },
    {
      title: nav.samples,
      href: `${base}${APPS_DIR}/${code === undefined ? '' : `?lang=${code}`}`,
      current: false,
    },
    { title: nav.catalog, href: `${base}${CATALOG_DIR}/`, current: false },
  ];
}
