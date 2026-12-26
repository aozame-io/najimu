/** What the components of this package say themselves, beside the words of `@najimu/ui`. */
import { jaCode, zhHansCode, type CodeWords } from './wordsCode';
import { jaDevice, zhHansDevice, type DeviceWords } from './wordsDevice';
import { jaDraw, zhHansDraw, type DrawWords } from './wordsDraw';
import { jaPage, zhHansPage, type PageToolWords } from './wordsPage';
import { jaPicture, zhHansPicture, type PictureWords } from './wordsPicture';

type OwnWords = CodeWords & DeviceWords & DrawWords & PageToolWords & PictureWords;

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
