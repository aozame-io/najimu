/** What the components of this package say themselves, beside the words of `@najimu/ui`. */
import { en as enUi, type Words as UiWords } from '#ui';

import { enComments, jaComments, zhHansComments, type CommentWords } from './wordsComments';
import { enDownloads, jaDownloads, zhHansDownloads, type DownloadWords } from './wordsDownloads';
import { enFiles, jaFiles, zhHansFiles, type FileWords } from './wordsFiles';
import { enFont, jaFont, zhHansFont, type FontWords } from './wordsFont';
import { enViewers, jaViewers, zhHansViewers, type ViewerWords } from './wordsViewers';

type OwnWords = CommentWords & DownloadWords & FileWords & FontWords & ViewerWords;
export type Words = UiWords & OwnWords;

export const en: Words = {
  ...enUi,
  ...enComments,
  ...enDownloads,
  ...enFiles,
  ...enFont,
  ...enViewers,
};

/** The words of this package in Japanese: `words={{ ja: [ja, filesJa] }}` on the provider. */
export const filesJa: OwnWords = {
  ...jaComments,
  ...jaDownloads,
  ...jaFiles,
  ...jaFont,
  ...jaViewers,
};
/** The words of this package in Simplified Chinese. */
export const filesZhHans: OwnWords = {
  ...zhHansComments,
  ...zhHansDownloads,
  ...zhHansFiles,
  ...zhHansFont,
  ...zhHansViewers,
};
