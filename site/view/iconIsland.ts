import { h, type JSX } from 'preact';

import { IconList } from './iconList';
import { ownIds } from './ownIds';
import { ICONS } from './page';
import { Words } from './words';

export const draw = (code: string | undefined): JSX.Element =>
  ownIds(h(Words, { code, children: h(IconList, { code }) }), ICONS);
