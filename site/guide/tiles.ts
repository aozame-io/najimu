/** 部品のページの絵の並び。部品の一覧（docs/components/index.md）と、トップページで使う。 */
import { h } from 'preact';
import { renderToString } from 'preact-render-to-string';

import { sourcePath, type Section } from '../view/page';
import { Tiles, type Props } from './tileList';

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

/** 目次のうち、部品の見出し。部品の一覧のある見出しから、最後の「その他」の前まで */
export function componentSections(toc: readonly Section[], code?: string): Section[] {
  const index = (path: string): boolean => sourcePath({ code, path }) === 'components/';
  const first = toc.findIndex(({ items }) => items.some(({ path }) => index(path)));
  return toc.slice(first, -1).map(({ text, collapsed, items }) => ({
    text,
    collapsed,
    items: items.filter(({ path }) => !index(path)),
  }));
}

type Given = Omit<Props, 'items'> & { toc: readonly Section[] };

/** 部品の一覧。見出しごとに分ける */
export const allTiles = ({ page, previews, toc }: Given): string =>
  renderToString(
    h(
      'div',
      { class: 'g-gallery' },
      componentSections(toc, page.code).map(({ text, items }) =>
        h('section', { key: text }, h('h2', {}, text), h(Tiles, { page, previews, items })),
      ),
    ),
  );

export function homeTiles({ page, previews, toc }: Given): string {
  const all = toc.flatMap(({ items }) => items);
  const items = HOME.flatMap(
    (wanted) => all.find(({ path }) => sourcePath({ code: page.code, path }) === wanted) ?? [],
  );
  return renderToString(h(Tiles, { page, previews, items }));
}
