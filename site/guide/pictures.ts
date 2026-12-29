/**
 * 部品の一覧の絵に、どの見本をどの大きさで使うか。小さくても何の部品か分かるように、ページごとに選ぶ。
 * 開いた形のように見本の初めの姿では伝わらないものと、ブラウザーで動いてから出るものは、ここで描く。
 * 書いていないページは、最初の動く見本をふつうの大きさで描く。
 */
import type { FunctionComponent } from 'preact';

import { Album, Camera, Crop, Emoji, Font, Model, Office, Pdf, StreetMap } from './pictureDrawings';
import {
  Choosing,
  Dragged,
  Fields,
  IconGrid,
  Layout,
  Navigation,
  OpenMenu,
  Recorded,
  Runner,
  Song,
  Talk,
  Tour,
  Voice,
} from './pictureParts';

export type Picture = {
  /** 何倍で見せるか */
  zoom: number;
  /** 縮める前の幅（px）。省くと中身の幅 */
  width?: number | undefined;
  /** 使う見本のファイルの名前（`src/OrderMenu.tsx` の `OrderMenu`）。省くと最初の動く見本 */
  example?: string;
  /** 開いて見せる。`Menu` のように `<details>` でできたもの */
  isOpen?: boolean;
  /** 見本を使わずに描く */
  draw?: FunctionComponent;
};

/** 部品のページ（`components/buttons`）→ 絵 */
export const PICTURES: Readonly<Record<string, Picture>> = {
  'components/buttons': { zoom: 0.8, width: 240 },
  'components/layout': { zoom: 0.68, draw: Layout },
  'components/navigation': { zoom: 0.72, draw: Navigation },
  'components/overlays': { zoom: 0.72, draw: OpenMenu, isOpen: true },
  'components/feedback': { zoom: 0.62, width: 310 },
  'components/toolbars': { zoom: 0.9 },
  'components/panels': { zoom: 0.68, width: 280 },
  'components/guides': { zoom: 0.76, draw: Tour },
  'components/text-fields': { zoom: 0.68, draw: Fields, width: 270 },
  'components/choosing': { zoom: 0.85, draw: Choosing },
  'components/dates': { zoom: 0.58, example: 'Stay' },
  'components/colors': { zoom: 0.55, example: 'WheelColor' },
  'components/emoji': { zoom: 1, draw: Emoji },
  'components/icon-picker': { zoom: 1, draw: IconGrid },
  'components/keyboard': { zoom: 0.52, width: 380 },
  'components/location': { zoom: 0.8, width: 240 },
  'components/drag-and-drop': { zoom: 0.85, draw: Dragged },
  'components/data': { zoom: 0.64, width: 310 },
  'components/dashboards': { zoom: 0.42, width: 480 },
  charts: { zoom: 0.62, width: 320 },
  maps: { zoom: 0.45, width: 420, example: 'Globe' },
  'street-map': { zoom: 0.62, draw: StreetMap },
  'components/organizations': { zoom: 0.5, width: 380, example: 'Teams' },
  'components/cards': { zoom: 0.62, width: 300 },
  'components/codes': { zoom: 0.72 },
  'components/links': { zoom: 0.72, width: 270 },
  'components/files': { zoom: 0.66, width: 300 },
  'components/comments': { zoom: 0.85, width: 230 },
  markdown: { zoom: 0.6, width: 320 },
  'markdown-editor': { zoom: 0.6, width: 330 },
  'rich-text-editor': { zoom: 0.6, width: 330 },
  pdf: { zoom: 0.8, draw: Pdf },
  office: { zoom: 0.8, draw: Office },
  'components/viewers': { zoom: 0.55, width: 360 },
  code: { zoom: 0.6, width: 340 },
  model: { zoom: 0.72, draw: Model },
  'components/fonts': { zoom: 0.9, draw: Font },
  'components/chat': { zoom: 0.62, width: 320, draw: Talk },
  'components/assistant': { zoom: 0.58, width: 340 },
  'components/messaging': { zoom: 0.58, width: 340, example: 'Team' },
  'components/voice': { zoom: 0.9, draw: Voice },
  'components/calls': { zoom: 0.42, width: 380, example: 'Pictures' },
  'components/media': { zoom: 1, draw: Album },
  'components/cropping': { zoom: 1, draw: Crop },
  'components/drawing': { zoom: 0.42, width: 480 },
  'components/camera': { zoom: 0.8, draw: Camera },
  'components/recorder': { zoom: 0.95, draw: Recorded },
  'components/playback': { zoom: 0.75, width: 260 },
  'components/music': { zoom: 0.72, draw: Song },
  'components/time': { zoom: 0.6, example: 'Tea' },
  'components/calculator': { zoom: 0.45 },
  'components/dice': { zoom: 0.72, width: 260 },
  'components/frames': { zoom: 0.7, width: 290 },
  'components/devices': { zoom: 0.45 },
  'components/code-runner': { zoom: 0.78, draw: Runner },
  'components/page-tools': { zoom: 0.7, width: 290 },
  'components/picture-button': { zoom: 0.7, width: 290 },
};
