/** What the charts say themselves. The words of `@najimu/ui` have those of `en` too, so an app with that needs no others for them. */
import { wordsOf } from '#core/internal';

import type { FlowWords } from './flow/flowWords';
import type { SpreadWords } from './spread/spreadWords';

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

type NumberWords = {
  chartCount: string;
  chartState: string;
  chartFrom: string;
  chartTo: string;
  /** How many of those at the step before are at this one: `62%`. */
  chartOfBefore: (share: string) => string;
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

const enNumbers: NumberWords = {
  chartCount: 'Count',
  chartState: 'State',
  chartFrom: 'From',
  chartTo: 'To',
  chartOfBefore: (share) => `${share} went on`,
};

/** In the language of the app. */
export const useWords = /* @__PURE__ */ wordsOf(en);

/** The words of the charts over time, in the language of the app. */
export const useTimeWords = /* @__PURE__ */ wordsOf(enTime);

/** The words of the charts of what is counted, and of states, in the language of the app. */
export const useNumberWords = /* @__PURE__ */ wordsOf(enNumbers);

/** The words of this package in Japanese: `words={{ ja: chartsJa }}` on the provider. */
export const chartsJa: Words & TimeWords & NumberWords & FlowWords & SpreadWords = {
  loading: '読み込み中',
  retry: 'やり直す',
  chartTime: '時刻',
  chartLast: '最新',
  chartMin: '最小',
  chartMean: '平均',
  chartMax: '最大',
  chartMore: (count) => `ほか ${count} 件`,
  chartMarked: (from, to) => `${from} から ${to} まで。Enter で拡大します`,
  chartCount: '件数',
  chartState: '状態',
  chartFrom: '開始',
  chartTo: '終了',
  chartOfBefore: (share) => `${share} が次へ`,
  chartAlone: (value) => `自分だけで ${value}`,
  chartCalls: (names) => `呼び出し先: ${names}`,
  chartOpen: '始値',
  chartHigh: '高値',
  chartLow: '安値',
  chartClose: '終値',
  chartLowQuarter: '25% 点',
  chartMedian: '中央値',
  chartHighQuarter: '75% 点',
  chartFar: '外れ値',
};
/** The words of this package in Simplified Chinese. */
export const chartsZhHans: Words & TimeWords & NumberWords & FlowWords & SpreadWords = {
  loading: '正在加载',
  retry: '重试',
  chartTime: '时间',
  chartLast: '最新',
  chartMin: '最小',
  chartMean: '平均',
  chartMax: '最大',
  chartMore: (count) => `另有 ${count} 项`,
  chartMarked: (from, to) => `${from} 至 ${to}。按 Enter 放大`,
  chartCount: '数量',
  chartState: '状态',
  chartFrom: '开始',
  chartTo: '结束',
  chartOfBefore: (share) => `${share} 继续`,
  chartAlone: (value) => `自身 ${value}`,
  chartCalls: (names) => `调用：${names}`,
  chartOpen: '开盘',
  chartHigh: '最高',
  chartLow: '最低',
  chartClose: '收盘',
  chartLowQuarter: '下四分位数',
  chartMedian: '中位数',
  chartHighQuarter: '上四分位数',
  chartFar: '离群值',
};
