/** What the components of this package say themselves, beside the words of `@najimu/ui`. */
import { jaCode, zhHansCode, type CodeWords } from './codeRunner/wordsCode';
import { jaDevice, zhHansDevice, type DeviceWords } from './device/wordsDevice';
import { jaDraw, zhHansDraw, type DrawWords } from './drawArea/wordsDraw';
import { jaPage, zhHansPage, type PageToolWords } from './pageTools/wordsPage';
import { jaPicture, zhHansPicture, type PictureWords } from './pictureButton/wordsPicture';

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
