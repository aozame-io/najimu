/** @jsxImportSource preact */
/** 部品のページを、絵の付いたタイルで並べる。 */
import {
  CameraIcon,
  FileTextIcon,
  GlobeIcon,
  LayersIcon,
  MapIcon,
  MicIcon,
  PinIcon,
  TableIcon,
  TypeIcon,
  VideoIcon,
  type Icon,
} from '@najimu/icons';

import { translationOf } from '../locales';
import type { Previews } from './previews';

/** 描いても絵にならないページ（端末のカメラを使うもの、ファイルを読んでから出るもの、文だけのもの）の、代わりのアイコン */
const ICONS: Record<string, Icon> = {
  'components/calls': VideoIcon,
  'components/camera': CameraIcon,
  'components/fonts': TypeIcon,
  'components/location': PinIcon,
  'components/recorder': MicIcon,
  'components/voice': MicIcon,
  maps: GlobeIcon,
  model: LayersIcon,
  office: TableIcon,
  pdf: FileTextIcon,
  'street-map': MapIcon,
};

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
        const source = translationOf(path)?.source ?? path;
        const html = Object.hasOwn(ICONS, source) ? undefined : previews.get(source);
        const Drawn = ICONS[source] ?? LayersIcon;
        return (
          <li key={path}>
            {html === undefined ? (
              <span class="g-picture is-icon">
                <Drawn />
              </span>
            ) : (
              <div class="g-picture" lang="en" aria-hidden="true" inert>
                {/* oxlint-disable-next-line react/no-danger -- docs/ の見本を描いた HTML */}
                <div dangerouslySetInnerHTML={{ __html: html }} />
              </div>
            )}
            <a href={base + path}>{text}</a>
          </li>
        );
      })}
    </ul>
  );
}
