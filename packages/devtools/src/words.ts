/** What the components of this package say themselves, beside the words of `@najimu/ui`. */
import { wordsOf } from '#core/internal';
import { en as enUi, type Words as UiWords } from '#ui';

import { enCode, jaCode, zhHansCode, type CodeWords } from './wordsCode';
import { enDevice, jaDevice, zhHansDevice, type DeviceWords } from './wordsDevice';
import { jaDraw, zhHansDraw } from './wordsDraw';
import { jaPage, zhHansPage } from './wordsPage';
import { jaPicture, zhHansPicture } from './wordsPicture';
import { enTools, type ToolWords } from './wordsTools';

type OwnWords = CodeWords & DeviceWords & ToolWords;
export type Words = UiWords & OwnWords;

const en: Words = {
  ...enUi,
  ...enCode,
  ...enDevice,
  ...enTools,
};

/** In the language of the app. */
export const useWords = /* @__PURE__ */ wordsOf(en);

/** The words of this package in Japanese: `words={{ ja: [ja, devtoolsJa] }}` on the provider. */
export const devtoolsJa: OwnWords = { ...jaCode, ...jaDevice, ...jaDraw, ...jaPage, ...jaPicture };
/** The words of this package in Simplified Chinese. */
export const devtoolsZhHans: OwnWords = {
  ...zhHansCode,
  ...zhHansDevice,
  ...zhHansDraw,
  ...zhHansPage,
  ...zhHansPicture,
};
