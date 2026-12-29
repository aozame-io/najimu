import { chartsJa, chartsZhHans } from '@najimu/charts/preact';
import { h, type JSX } from 'preact';

import { ownIds } from './ownIds';
import { STAGE } from './page';
import { Stage } from './stage';
import { Words } from './words';

export const draw = (code: string | undefined): JSX.Element =>
  ownIds(
    h(Words, { code, more: { ja: chartsJa, zh: chartsZhHans }, children: h(Stage, { code }) }),
    STAGE,
  );
