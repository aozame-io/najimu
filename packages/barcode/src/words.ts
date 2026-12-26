/** What the components of this package say themselves, beside the words of `@najimu/ui`. */
import { en as enUi, type Words as UiWords } from '#ui';

import { enCodes, jaCodes, zhHansCodes, type CodeWords } from './wordsCodes';

type OwnWords = CodeWords;
export type Words = UiWords & OwnWords;

export const en: Words = { ...enUi, ...enCodes };

/** The words of this package in Japanese: `words={{ ja: [ja, barcodeJa] }}` on the provider. */
export const barcodeJa: OwnWords = { ...jaCodes };
/** The words of this package in Simplified Chinese. */
export const barcodeZhHans: OwnWords = { ...zhHansCodes };
