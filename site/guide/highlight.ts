/** コードの色付け（shiki）。色は Najimu のトークン（`--najimu-code-*`）で決めるので、テーマを替えるとコードの色も変わる。 */
import { createCssVariablesTheme, createHighlighter, type BundledLanguage } from 'shiki';

import { escapeHtml } from './escape';

/** docs/ のコードの言語。足りないものは、ビルドが落ちて分かる */
const LANGUAGES = ['astro', 'css', 'diff', 'html', 'js', 'json', 'md', 'sh', 'ts', 'tsx', 'xml'];

/** shiki の色 → guide.css のクラス。ここに無い色は、地の文字の色のまま */
const CLASSES: Record<string, string> = {
  'var(--token-comment)': 'c-comment',
  'var(--token-string)': 'c-string',
  'var(--token-string-expression)': 'c-string',
  'var(--token-keyword)': 'c-keyword',
  'var(--token-constant)': 'c-number',
  'var(--token-parameter)': 'c-number',
  'var(--token-function)': 'c-attr',
};

/** コード → 色の付いた HTML（`<pre>` は含まない）。1 語ずつの style をクラスにして、HTML を小さくする */
export async function createHighlight(): Promise<(code: string, language: string) => string> {
  const theme = createCssVariablesTheme({ name: 'najimu', variablePrefix: '--' });
  const shiki = await createHighlighter({
    themes: [theme],
    langs: LANGUAGES,
    langAlias: { svg: 'xml' },
  });
  return (code, language) =>
    shiki
      .codeToTokens(code, {
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- 知らない言語なら shiki が投げて、ビルドが止まる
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
