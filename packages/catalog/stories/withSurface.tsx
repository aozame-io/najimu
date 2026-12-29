/** @jsxImportSource #jsx */
import { barcodeJa, barcodeZhHans } from '@najimu/barcode/preact';
import { cardsJa, cardsZhHans } from '@najimu/cards/preact';
import { chartsJa, chartsZhHans } from '@najimu/charts/preact';
import { chatJa, chatZhHans } from '@najimu/chat/preact';
import { dashboardJa, dashboardZhHans } from '@najimu/dashboard/preact';
import { devtoolsJa, devtoolsZhHans } from '@najimu/devtools/preact';
import { filesJa, filesZhHans } from '@najimu/files/preact';
import { mediaJa, mediaZhHans } from '@najimu/media/preact';
import { organizationJa, organizationZhHans } from '@najimu/organization/preact';
import { ja, UiProvider, zhHans } from '@najimu/ui/preact';
import type { Decorator } from '@soroe/soroe';

import { speak } from './language';
import { themeOf } from './themeOf';

import s from './surface.module.css';

const WORDS = {
  ja: [
    ja,
    barcodeJa,
    cardsJa,
    chartsJa,
    chatJa,
    dashboardJa,
    devtoolsJa,
    filesJa,
    mediaJa,
    organizationJa,
  ],
  'zh-Hans': [
    zhHans,
    barcodeZhHans,
    cardsZhHans,
    chartsZhHans,
    chatZhHans,
    dashboardZhHans,
    devtoolsZhHans,
    filesZhHans,
    mediaZhHans,
    organizationZhHans,
  ],
};

/**
 * Where a story stands, in `parameters.place`. `page` is a whole app, without room around it. `center` is
 * something small, as wide as it is, in the middle. A number is for what takes the width it gets, such as
 * a field: that many pixels, in the middle. Left out, a story has the whole width, with room around it.
 */
type Place = 'page' | 'center' | number;

const isPlace = (value: unknown): value is Place =>
  value === 'page' || value === 'center' || typeof value === 'number';

/** Puts each story on the UI's background, light or dark as the UI is, in the language chosen in the toolbar. */
export const withSurface: Decorator = (Story, { globals, parameters }) => {
  speak(globals);
  const { locale } = globals;
  const given: unknown = parameters['place'];
  const place = isPlace(given) ? given : undefined;
  const isMiddle = place === 'center' || typeof place === 'number';
  const look = [s['surface'], place === 'page' && s['is-page'], isMiddle && s['is-middle']];
  return (
    <UiProvider
      theme={themeOf(globals)}
      words={WORDS}
      locale={typeof locale === 'string' && locale !== '' ? locale : 'en-US'}
    >
      <div className={look.filter(Boolean).join(' ')} data-place={isMiddle ? undefined : ''}>
        {isMiddle ? (
          <div
            className={s['middle']}
            data-place=""
            style={typeof place === 'number' ? { width: `${place}px` } : {}}
          >
            <Story />
          </div>
        ) : (
          <Story />
        )}
      </div>
    </UiProvider>
  );
};
