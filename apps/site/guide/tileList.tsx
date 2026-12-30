/** @jsxImportSource preact */
/** 部品のページを、絵の付いたタイルで並べる。 */
import { LayersIcon } from '@najimu/icons';

import { translationOf } from '../locales';
import type { Previews } from './previews';

type Tile = { text: string; path: string };
export type Props = {
  base: string;
  previews: Previews;
  items: readonly Tile[];
};

export function Tiles({ base, previews, items }: Props) {
  return (
    <ul class="g-tiles">
      {items.map(({ text, path }) => {
        const picture = previews.get(translationOf(path)?.source ?? path);
        return (
          <li key={path}>
            {picture === undefined ? (
              <span class="g-picture is-icon">
                <LayersIcon />
              </span>
            ) : (
              <div class="g-picture" lang="en" aria-hidden="true" inert>
                <div
                  style={{ zoom: picture.zoom, width: picture.width ?? 'max-content' }}
                  // oxlint-disable-next-line react/no-danger -- docs/ の見本を描いた HTML
                  dangerouslySetInnerHTML={{ __html: picture.html }}
                />
              </div>
            )}
            <a href={base + path}>{text}</a>
          </li>
        );
      })}
    </ul>
  );
}
