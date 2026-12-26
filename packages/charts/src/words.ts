/** What the charts say themselves. The words of `@najimu/ui` have those of `en` too, so an app with that needs no others for them. */
import { wordsOf } from '#core/internal';

type Words = { loading: string; retry: string };

type TimeWords = {
  chartTime: string;
  chartLast: string;
  chartMin: string;
  chartMean: string;
  chartMax: string;
  /** How many series there are besides those that are named at the pointer. */
  chartMore: (count: number) => string;
  /** The part of the time that is marked and not yet zoomed into. */
  chartMarked: (from: string, to: string) => string;
};

const en: Words = { loading: 'Loading', retry: 'Try again' };

const enTime: TimeWords = {
  chartTime: 'Time',
  chartLast: 'Last',
  chartMin: 'Min',
  chartMean: 'Mean',
  chartMax: 'Max',
  chartMore: (count) => `${count} more`,
  chartMarked: (from, to) => `${from} to ${to}. Press Enter to zoom in`,
};

/** In the language of the app. */
export const useWords = /* @__PURE__ */ wordsOf(en);

/** The words of the charts over time, in the language of the app. */
export const useTimeWords = /* @__PURE__ */ wordsOf(enTime);

/** The words of this package in Japanese: `words={{ ja: chartsJa }}` on the provider. */
export const chartsJa: Words & TimeWords = {
  loading: '読み込み中',
  retry: 'やり直す',
  chartTime: '時刻',
  chartLast: '最新',
  chartMin: '最小',
  chartMean: '平均',
  chartMax: '最大',
  chartMore: (count) => `ほか ${count} 件`,
  chartMarked: (from, to) => `${from} から ${to} まで。Enter で拡大します`,
};
/** The words of this package in Simplified Chinese. */
export const chartsZhHans: Words & TimeWords = {
  loading: '正在加载',
  retry: '重试',
  chartTime: '时间',
  chartLast: '最新',
  chartMin: '最小',
  chartMean: '平均',
  chartMax: '最大',
  chartMore: (count) => `另有 ${count} 项`,
  chartMarked: (from, to) => `${from} 至 ${to}。按 Enter 放大`,
};
