/** What the components of this package say themselves, beside the words of `@najimu/ui`. */
import { en as enUi, type Words as UiWords } from '#ui';

import { enMembers, jaMembers, zhHansMembers, type MemberWords } from './wordsMembers';
import { enTeams, jaTeams, zhHansTeams, type TeamWords } from './wordsTeams';

type OwnWords = MemberWords & TeamWords;
export type Words = UiWords & OwnWords;

export const en: Words = { ...enUi, ...enMembers, ...enTeams };

/** The words of this package in Japanese: `words={{ ja: [ja, organizationJa] }}` on the provider. */
export const organizationJa: OwnWords = { ...jaMembers, ...jaTeams };
/** The words of this package in Simplified Chinese. */
export const organizationZhHans: OwnWords = { ...zhHansMembers, ...zhHansTeams };
