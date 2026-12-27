/** What the components of this package say themselves, beside the words of `@najimu/ui`. */
import { en as enUi, type Words as UiWords } from '#ui';

import { enEditor, jaEditor, zhHansEditor, type EditorWords } from './wordsEditor';
import { enMembers, jaMembers, zhHansMembers, type MemberWords } from './wordsMembers';
import { enTeams, jaTeams, zhHansTeams, type TeamWords } from './wordsTeams';

type OwnWords = MemberWords & TeamWords & EditorWords;
export type Words = UiWords & OwnWords;

export const en: Words = { ...enUi, ...enMembers, ...enTeams, ...enEditor };

/** The words of this package in Japanese: `words={{ ja: [ja, organizationJa] }}` on the provider. */
export const organizationJa: OwnWords = { ...jaMembers, ...jaTeams, ...jaEditor };
/** The words of this package in Simplified Chinese. */
export const organizationZhHans: OwnWords = { ...zhHansMembers, ...zhHansTeams, ...zhHansEditor };
