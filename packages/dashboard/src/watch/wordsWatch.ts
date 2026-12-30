/** What the parts of a dashboard for watching a service say themselves. */
export type TimeRangeWords = {
  /** `Last 15 minutes` */
  rangeLast: (duration: string) => string;
  rangeBack: string;
  rangeForward: string;
  rangeWider: string;
  /** The name of the panel, and of the button before what is chosen. */
  rangeTitle: string;
  rangeFrom: string;
  rangeTo: string;
  rangeApply: string;
  /** When the end is not after the start. */
  rangeTurned: string;
};

export type RefreshWords = {
  refresh: string;
  refreshEvery: string;
  refreshOff: string;
};

export type QueryWords = {
  /** For screen readers, when the suggestions change. */
  querySuggestions: (count: number) => string;
};

export const enTimeRange: TimeRangeWords = {
  rangeLast: (duration) => `Last ${duration}`,
  rangeBack: 'Earlier',
  rangeForward: 'Later',
  rangeWider: 'Twice as long',
  rangeTitle: 'Time range',
  rangeFrom: 'From',
  rangeTo: 'To',
  rangeApply: 'Apply',
  rangeTurned: 'The end has to be after the start',
};

export const enRefresh: RefreshWords = {
  refresh: 'Refresh',
  refreshEvery: 'Refresh by itself',
  refreshOff: 'Off',
};

export const enQuery: QueryWords = {
  querySuggestions: (count) => (count === 1 ? '1 suggestion' : `${String(count)} suggestions`),
};

export type WatchWords = TimeRangeWords & RefreshWords & QueryWords;

export const jaWatch: WatchWords = {
  rangeLast: (duration) => `過去 ${duration}`,
  rangeBack: '前の期間',
  rangeForward: '次の期間',
  rangeWider: '期間を2倍にする',
  rangeTitle: '期間',
  rangeFrom: '開始',
  rangeTo: '終了',
  rangeApply: '適用',
  rangeTurned: '終了は開始より後にしてください',
  refresh: '更新',
  refreshEvery: '自動更新の間隔',
  refreshOff: 'オフ',
  querySuggestions: (count) => `候補 ${String(count)} 件`,
};

export const zhHansWatch: WatchWords = {
  rangeLast: (duration) => `最近 ${duration}`,
  rangeBack: '上一段时间',
  rangeForward: '下一段时间',
  rangeWider: '时间段加倍',
  rangeTitle: '时间范围',
  rangeFrom: '开始',
  rangeTo: '结束',
  rangeApply: '应用',
  rangeTurned: '结束时间必须晚于开始时间',
  refresh: '刷新',
  refreshEvery: '自动刷新间隔',
  refreshOff: '关闭',
  querySuggestions: (count) => `${String(count)} 条建议`,
};
