/** What the components of this package say themselves, beside the words of `@najimu/ui`. */
import { wordsOf } from '#core/internal';
import { en as enUi, type Words as UiWords } from '#ui';

import { enAssistant, jaAssistant, zhHansAssistant, type AssistantWords } from './wordsAssistant';
import { enChat, jaChat, zhHansChat, type ChatWords } from './wordsChat';
import { enEmoji, jaEmoji, zhHansEmoji, type EmojiWords } from './wordsEmoji';
import { enMessages, jaMessages, zhHansMessages, type MessagesWords } from './wordsMessages';
import { enVoice, jaVoice, zhHansVoice, type VoiceWords } from './wordsVoice';

type OwnWords = AssistantWords & ChatWords & EmojiWords & MessagesWords & VoiceWords;
export type Words = UiWords & OwnWords;

export const en: Words = {
  ...enUi,
  ...enAssistant,
  ...enChat,
  ...enEmoji,
  ...enMessages,
  ...enVoice,
};

/** In the language of the app. */
export const useWords = /* @__PURE__ */ wordsOf(en);

/** The words of this package in Japanese: `words={{ ja: [ja, chatJa] }}` on the provider. */
export const chatJa: OwnWords = {
  ...jaAssistant,
  ...jaChat,
  ...jaEmoji,
  ...jaMessages,
  ...jaVoice,
};
/** The words of this package in Simplified Chinese. */
export const chatZhHans: OwnWords = {
  ...zhHansAssistant,
  ...zhHansChat,
  ...zhHansEmoji,
  ...zhHansMessages,
  ...zhHansVoice,
};
