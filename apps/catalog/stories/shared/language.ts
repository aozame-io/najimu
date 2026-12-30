/** The language chosen in the toolbar, for the text of the stories (../translated.ts). */
import { jaAuth } from '../screens/auth/wordsJa';
import { zhAuth } from '../screens/auth/wordsZh';
import { jaButtons } from '../ui/buttons/wordsJa';
import { zhButtons } from '../ui/buttons/wordsZh';
import { jaCards } from '../cards/wordsJa';
import { zhCards } from '../cards/wordsZh';
import { jaCodes } from '../barcode/wordsJa';
import { zhCodes } from '../barcode/wordsZh';
import { jaDiceStories } from '../ui/dice/wordsJa';
import { zhDiceStories } from '../ui/dice/wordsZh';
import { jaEmails } from '../screens/emails/wordsViewJa';
import { zhEmails } from '../screens/emails/wordsViewZh';
import { jaFiles } from '../screens/files/wordsJa';
import { zhFiles } from '../screens/files/wordsZh';
import { jaInk } from '../ink/wordsJa';
import { zhInk } from '../ink/wordsZh';
import { jaOrganization } from '../screens/organization/wordsJa';
import { zhOrganization } from '../screens/organization/wordsZh';
import { jaSettings } from '../screens/settings/wordsJa';
import { zhSettings } from '../screens/settings/wordsZh';
import { jaAssistant } from './wordsAssistantJa';
import { zhAssistant } from './wordsAssistantZh';
import { jaCharts } from './wordsChartsJa';
import { zhCharts } from './wordsChartsZh';
import { jaComments } from './wordsCommentsJa';
import { zhComments } from './wordsCommentsZh';
import { jaDashboard } from './wordsDashboardJa';
import { zhDashboard } from './wordsDashboardZh';
import { jaDrag } from './wordsDragJa';
import { zhDrag } from './wordsDragZh';
import { jaEvents } from './wordsEventsJa';
import { zhEvents } from './wordsEventsZh';
import { jaGuide } from './wordsGuideJa';
import { zhGuide } from './wordsGuideZh';
import { ja } from './wordsJa';
import { jaMaps } from './wordsMapsJa';
import { zhMaps } from './wordsMapsZh';
import { jaMarkdown } from './wordsMarkdownJa';
import { zhMarkdown } from './wordsMarkdownZh';
import { jaMessages } from './wordsMessagesJa';
import { zhMessages } from './wordsMessagesZh';
import { jaMonitor } from './wordsMonitorJa';
import { zhMonitor } from './wordsMonitorZh';
import { jaShare } from './wordsShareJa';
import { zhShare } from './wordsShareZh';
import { jaShow } from './wordsShowJa';
import { zhShow } from './wordsShowZh';
import { zh } from './wordsZh';

const WORDS: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  ja: {
    ...jaAuth,
    ...ja,
    ...jaShow,
    ...jaCharts,
    ...jaCodes,
    ...jaDiceStories,
    ...jaComments,
    ...jaAssistant,
    ...jaMaps,
    ...jaMarkdown,
    ...jaSettings,
    ...jaOrganization,
    ...jaEmails,
    ...jaMessages,
    ...jaDashboard,
    ...jaCards,
    ...jaDrag,
    ...jaEvents,
    ...jaFiles,
    ...jaGuide,
    ...jaShare,
    ...jaMonitor,
    ...jaButtons,
    ...jaInk,
  },
  zh: {
    ...zhAuth,
    ...zh,
    ...zhShow,
    ...zhCharts,
    ...zhCodes,
    ...zhDiceStories,
    ...zhComments,
    ...zhAssistant,
    ...zhMaps,
    ...zhMarkdown,
    ...zhSettings,
    ...zhOrganization,
    ...zhEmails,
    ...zhMessages,
    ...zhDashboard,
    ...zhCards,
    ...zhDrag,
    ...zhEvents,
    ...zhFiles,
    ...zhGuide,
    ...zhShare,
    ...zhMonitor,
    ...zhButtons,
    ...zhInk,
  },
};

/** `ja`, `zh`, …; `en` until a language is chosen. */
export const languageOf = (globals: Record<string, unknown>): string =>
  typeof globals['locale'] === 'string' ? globals['locale'].slice(0, 2) : 'en';

let words: Readonly<Record<string, string>> | undefined;

/** Called for each story that is drawn. */
export function speak(globals: Record<string, unknown>): void {
  words = WORDS[languageOf(globals)];
}

/** The text in the language of the story, else as it is. Spaces around it stay, and `Finish: Buy milk` is two texts. */
export function translated(text: string): string {
  if (words === undefined) return text;
  const inner = text.trim();
  const found = words[inner] ?? words[text];
  if (found !== undefined) return text.replace(inner, () => found);
  const [, before, after] = /^(Finish|Reopen): (.+)$/u.exec(text) ?? [];
  if (before !== undefined && after !== undefined)
    return `${words[before] ?? before}: ${words[after] ?? after}`;
  const count = /^\d+(?= icons$)/u.exec(text)?.[0];
  return count === undefined ? text : `${count} ${words['icons'] ?? 'icons'}`;
}

/** A `play` that looks for the English texts: it does not run while another language is chosen. */
export const inEnglish =
  <C extends { globals: Record<string, unknown> }>(play: (context: C) => Promise<void>) =>
  async (context: C): Promise<void> => {
    if (languageOf(context.globals) === 'en') await play(context);
  };

export const isTranslating = (): boolean => words !== undefined;
