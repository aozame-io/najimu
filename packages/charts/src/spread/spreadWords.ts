/** What the box plot says itself. */
import { wordsOf } from '#core/internal';

export type SpreadWords = {
  chartCount: string;
  chartMin: string;
  /** A quarter of the numbers is not above it. */
  chartLowQuarter: string;
  chartMedian: string;
  /** A quarter of the numbers is not below it. */
  chartHighQuarter: string;
  chartMax: string;
  /** How many are far from the others. */
  chartFar: string;
};

const en: SpreadWords = {
  chartCount: 'Count',
  chartMin: 'Min',
  chartLowQuarter: 'Lower quartile',
  chartMedian: 'Median',
  chartHighQuarter: 'Upper quartile',
  chartMax: 'Max',
  chartFar: 'Outliers',
};

/** In the language of the app. */
export const useSpreadWords = /* @__PURE__ */ wordsOf(en);
