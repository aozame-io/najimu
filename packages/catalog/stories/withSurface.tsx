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

/** Puts each story on the UI's background, light or dark as the UI is, in the language chosen in the toolbar. */
export const withSurface: Decorator = (Story, { globals }) => {
  speak(globals);
  const { locale } = globals;
  return (
    <UiProvider
      theme={themeOf(globals)}
      words={WORDS}
      locale={typeof locale === 'string' && locale !== '' ? locale : 'en-US'}
    >
      <div className={s['surface']}>
        <Story />
      </div>
    </UiProvider>
  );
};
