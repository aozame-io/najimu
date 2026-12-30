/** What the components of this package say themselves, beside the words of `@najimu/ui`. */
import { en as enUi, type Words as UiWords } from '#ui';

import {
  enDashboard,
  jaDashboard,
  zhHansDashboard,
  type DashboardWords,
} from './panels/wordsDashboard';
import { enEvents, jaEvents, zhHansEvents, type EventWords } from './timeline/wordsEvents';
import {
  enAlerts,
  enGoal,
  enLogs,
  enTrace,
  jaLogs,
  zhHansLogs,
  type LogsWords,
} from './watch/wordsLogs';
import {
  enQuery,
  enRefresh,
  enTimeRange,
  jaWatch,
  zhHansWatch,
  type WatchWords,
} from './watch/wordsWatch';

type OwnWords = DashboardWords & EventWords & WatchWords & LogsWords;
export type Words = UiWords & OwnWords;

export const en: Words = {
  ...enUi,
  ...enDashboard,
  ...enEvents,
  ...enTimeRange,
  ...enRefresh,
  ...enQuery,
  ...enLogs,
  ...enTrace,
  ...enAlerts,
  ...enGoal,
};

/** The words of this package in Japanese: `words={{ ja: [ja, dashboardJa] }}` on the provider. */
export const dashboardJa: OwnWords = { ...jaDashboard, ...jaEvents, ...jaWatch, ...jaLogs };
/** The words of this package in Simplified Chinese. */
export const dashboardZhHans: OwnWords = {
  ...zhHansDashboard,
  ...zhHansEvents,
  ...zhHansWatch,
  ...zhHansLogs,
};
