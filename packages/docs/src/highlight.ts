/** Colors code while building. The colors are classes for the variables `--najimu-code-*`, so the theme sets them. */
import { createCssVariablesTheme, createHighlighter, type BundledLanguage } from 'shiki';

import { escapeHtml } from './html';

/** Code in any other language stops the build, unless `languages` has it. */
const LANGUAGES: readonly string[] = [
  'astro',
  'css',
  'diff',
  'html',
  'js',
  'json',
  'md',
  'sh',
  'ts',
  'tsx',
  'xml',
];

/** What is not here keeps the color of the text. */
const CLASSES: Record<string, string> = {
  'var(--token-comment)': 'c-comment',
  'var(--token-string)': 'c-string',
  'var(--token-string-expression)': 'c-string',
  'var(--token-keyword)': 'c-keyword',
  'var(--token-constant)': 'c-number',
  'var(--token-parameter)': 'c-number',
  'var(--token-function)': 'c-attr',
};

/** Makes code into HTML without the `<pre>`. `languages` are more names or aliases that shiki knows. */
export async function createHighlight(
  languages: readonly string[] = [],
): Promise<(code: string, language: string) => string> {
  const theme = createCssVariablesTheme({ name: 'najimu', variablePrefix: '--' });
  const shiki = await createHighlighter({
    themes: [theme],
    langs: [...new Set([...LANGUAGES, ...languages])],
    langAlias: { svg: 'xml' },
  });
  return (code, language) =>
    shiki
      .codeToTokens(code, {
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- shiki throws for a language it does not know
        lang: (language === '' ? 'text' : language) as BundledLanguage,
        theme: 'najimu',
      })
      .tokens.map((line) =>
        line
          .map(({ content, color = '' }) => {
            const name = CLASSES[color];
            const text = escapeHtml(content);
            return name === undefined ? text : `<span class="${name}">${text}</span>`;
          })
          .join(''),
      )
      .join('\n');
}
