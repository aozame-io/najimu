/** What the charts of flows, calls and prices say themselves. */
import { wordsOf } from '#core/internal';

export type FlowWords = {
  /** What was spent in a function alone, without what it called. */
  chartAlone: (value: string) => string;
  /** What a service of the map calls: their names. */
  chartCalls: (names: string) => string;
  chartOpen: string;
  chartHigh: string;
  chartLow: string;
  chartClose: string;
};

const en: FlowWords = {
  chartAlone: (value) => `${value} in itself`,
  chartCalls: (names) => `Calls ${names}`,
  chartOpen: 'Open',
  chartHigh: 'High',
  chartLow: 'Low',
  chartClose: 'Close',
};

/** In the language of the app. */
export const useFlowWords = /* @__PURE__ */ wordsOf(en);
