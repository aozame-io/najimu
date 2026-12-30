/** What the components of this package say themselves, beside the words of `@najimu/ui`. */
import { en as enUi, type Words as UiWords } from '#ui';

import {
  enAssistant,
  jaAssistant,
  zhHansAssistant,
  type AssistantWords,
} from './assistant/wordsAssistant';
import { enCall, jaCall, zhHansCall, type CallWords } from './calls/wordsCall';
import { enEmoji, jaEmoji, zhHansEmoji, type EmojiWords } from './emoji/wordsEmoji';
import {
  enMessages,
  jaMessages,
  zhHansMessages,
  type MessagesWords,
} from './messages/wordsMessages';
import { enChat, jaChat, zhHansChat, type ChatWords } from './talk/wordsChat';
import { enVoice, jaVoice, zhHansVoice, type VoiceWords } from './voice/wordsVoice';

type OwnWords = AssistantWords & CallWords & ChatWords & EmojiWords & MessagesWords & VoiceWords;
export type Words = UiWords & OwnWords;

export const en: Words = {
  ...enUi,
  ...enAssistant,
  ...enCall,
  ...enChat,
  ...enEmoji,
  ...enMessages,
  ...enVoice,
};

/** The words of this package in Japanese: `words={{ ja: [ja, chatJa] }}` on the provider. */
export const chatJa: OwnWords = {
  ...jaAssistant,
  ...jaCall,
  ...jaChat,
  ...jaEmoji,
  ...jaMessages,
  ...jaVoice,
};
/** The words of this package in Simplified Chinese. */
export const chatZhHans: OwnWords = {
  ...zhHansAssistant,
  ...zhHansCall,
  ...zhHansChat,
  ...zhHansEmoji,
  ...zhHansMessages,
  ...zhHansVoice,
};
