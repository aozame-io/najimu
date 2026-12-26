/** What the charts say themselves. The words of `@najimu/ui` have both too, so an app with that needs no others. */
import { wordsOf } from '#core/internal';

type Words = { loading: string; retry: string };

const en: Words = { loading: 'Loading', retry: 'Try again' };

/** In the language of the app. */
export const useWords = /* @__PURE__ */ wordsOf(en);

/** The words of this package in Japanese: `words={{ ja: chartsJa }}` on the provider. */
export const chartsJa: Words = { loading: '読み込み中', retry: 'やり直す' };
/** The words of this package in Simplified Chinese. */
export const chartsZhHans: Words = { loading: '正在加载', retry: '重试' };
