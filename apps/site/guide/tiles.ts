/** 部品のページの絵の並び。部品の一覧（docs/components/index.md の `<ComponentTiles />`）と、トップページで使う。 */
import type { BlockProps, SiteTools } from '@najimu/docs';
import { h } from 'preact';
import { renderToString } from 'preact-render-to-string';

import { translationOf } from '../locales';
import { previews } from './previews';
import { Tiles, type Props } from './tileList';

type Sections = SiteTools['sections'];
const sourceOf = (path: string): string => translationOf(path)?.source ?? path;

/** トップページに出すもの。いろいろな用途が 1 つずつ見えるように選ぶ */
const HOME = [
  'charts',
  'components/assistant',
  'components/dates',
  'components/files',
  'components/cards',
  'components/colors',
  'components/organizations',
  'components/time',
];

const isIndex = (path: string): boolean => sourceOf(path) === 'components/';

/** 目次のうち、部品の見出し。部品の一覧のある見出しから、最後の「その他」の前まで */
export function componentSections(toc: Sections): Sections {
  const first = toc.findIndex(({ items }) => items.some(({ path }) => isIndex(path)));
  return toc.slice(first, -1).map(({ text, items }) => ({
    text,
    items: items.filter(({ path }) => !isIndex(path)),
  }));
}

type Given = Omit<Props, 'items'> & { toc: Sections };

/** 部品の一覧。見出しごとに分ける */
export const allTiles = ({ base, previews: drawn, toc }: Given): string =>
  renderToString(
    h(
      'div',
      { class: 'g-gallery' },
      componentSections(toc).map(({ text, items }) =>
        h('section', { key: text }, h('h2', {}, text), h(Tiles, { base, previews: drawn, items })),
      ),
    ),
  );

/** 印が `home` なら、選んだものだけ */
export async function drawTiles(
  { base, only }: BlockProps,
  { sections }: SiteTools,
): Promise<string> {
  const drawn = await previews();
  if (only !== 'home') return allTiles({ base, previews: drawn, toc: sections });
  const all = sections.flatMap(({ items }) => items);
  const items = HOME.flatMap((wanted) => all.find(({ path }) => sourceOf(path) === wanted) ?? []);
  return renderToString(h(Tiles, { base, previews: drawn, items }));
}
