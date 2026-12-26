/** What the components of this package say themselves, beside the words of `@najimu/ui`. */
import { en as enUi, type Words as UiWords } from '#ui';

import { enDashboard, jaDashboard, zhHansDashboard, type DashboardWords } from './wordsDashboard';
import { enEvents, jaEvents, zhHansEvents, type EventWords } from './wordsEvents';

type OwnWords = DashboardWords & EventWords;
export type Words = UiWords & OwnWords;

export const en: Words = { ...enUi, ...enDashboard, ...enEvents };

/** The words of this package in Japanese: `words={{ ja: [ja, dashboardJa] }}` on the provider. */
export const dashboardJa: OwnWords = { ...jaDashboard, ...jaEvents };
/** The words of this package in Simplified Chinese. */
export const dashboardZhHans: OwnWords = { ...zhHansDashboard, ...zhHansEvents };
