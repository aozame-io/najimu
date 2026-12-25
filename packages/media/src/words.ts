/** What the components of this package say themselves, beside the words of `@najimu/ui`. */
import { wordsOf } from '#core/internal';
import { en as enUi, type Words as UiWords } from '#ui';

import { enCrop, jaCrop, zhHansCrop, type CropWords } from './wordsCrop';
import { enMedia, jaMedia, zhHansMedia, type MediaWords } from './wordsMedia';
import { enMusic, jaMusic, zhHansMusic, type MusicWords } from './wordsMusic';
import { enRecorder, jaRecorder, zhHansRecorder, type RecorderWords } from './wordsRecorder';
import { enVideo, jaVideo, zhHansVideo, type VideoWords } from './wordsVideo';

type OwnWords = CropWords & MediaWords & MusicWords & RecorderWords & VideoWords;
export type Words = UiWords & OwnWords;

export const en: Words = {
  ...enUi,
  ...enCrop,
  ...enMedia,
  ...enMusic,
  ...enRecorder,
  ...enVideo,
};

/** In the language of the app. */
export const useWords = /* @__PURE__ */ wordsOf(en);

/** The words of this package in Japanese: `words={{ ja: [ja, mediaJa] }}` on the provider. */
export const mediaJa: OwnWords = { ...jaCrop, ...jaMedia, ...jaMusic, ...jaRecorder, ...jaVideo };
/** The words of this package in Simplified Chinese. */
export const mediaZhHans: OwnWords = {
  ...zhHansCrop,
  ...zhHansMedia,
  ...zhHansMusic,
  ...zhHansRecorder,
  ...zhHansVideo,
};
