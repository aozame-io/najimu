/**
 * What the catalog itself says, in the language of the toolbar: titles, names of stories, descriptions
 * and those of the props. English is in the stories and the components. The descriptions are beside the stories,
 * in <stories>.ja.md and <stories>.zh.md, by the id of the component or the story.
 */
import { languageOf } from '../stories/shared/language';
import { NAMES, TITLES } from './labels';
import { PROPS } from './props';

export { PROPS } from './props';

/** `## id` and the Markdown below it, by id. */
export function sectionsOf(markdown: string): Readonly<Record<string, string>> {
  return Object.fromEntries(
    markdown
      .split(/^## /mu)
      .slice(1)
      .map((section) => {
        const end = section.indexOf('\n');
        return [section.slice(0, end).trim(), section.slice(end).trim()];
      }),
  );
}

const together = (files: Readonly<Record<string, string>>): Readonly<Record<string, string>> =>
  sectionsOf(Object.values(files).join('\n'));

export const DESCRIPTIONS: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  ja: together(
    import.meta.glob('../stories/**/*.ja.md', { eager: true, query: '?raw', import: 'default' }),
  ),
  zh: together(
    import.meta.glob('../stories/**/*.zh.md', { eager: true, query: '?raw', import: 'default' }),
  ),
};

type Text = { kind: string; id: string; text: string };

/** For `parameters.docs.translate`. */
export function translate(
  { kind, id, text }: Text,
  { globals }: { globals: Record<string, unknown> },
): string | undefined {
  const language = languageOf(globals);
  if (kind === 'title') return TITLES[language]?.[text];
  if (kind === 'name') return NAMES[language]?.[text];
  // A long comment has line breaks where the code had them
  if (kind === 'arg') return PROPS[language]?.[text.replaceAll(/\s+/gu, ' ')];
  return DESCRIPTIONS[language]?.[id];
}
