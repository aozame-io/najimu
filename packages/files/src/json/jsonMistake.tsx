/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { LoadError } from '#ui';

import type { JsonMistake as Mistake } from './json';
import { enViewers } from '../viewers/wordsViewers';

import s from './jsonViewer.module.css';

const useWords = /* @__PURE__ */ wordsOf(enViewers);

/** So many lines in front of the mistake, and so many letters around it on its line. */
const LINES = 2;
const AROUND = 60;

/** Where a text stops being JSON, with the lines before it and a sign below the place. */
export function JsonMistake({ text, mistake }: { text: string; mistake: Mistake }) {
  const words = useWords();
  const { line, column } = mistake;
  const lines = text.split(/\r\n?|\n/u).slice(Math.max(0, line - 1 - LINES), line);
  const from = Math.max(0, column - 1 - AROUND);
  const cut = lines.map((one) => one.slice(from, from + 2 * AROUND).replaceAll('\t', ' '));
  return (
    <div className={s['mistake']}>
      <LoadError>{words.notJson(line, column)}</LoadError>
      <pre
        className={s['code']}
        dir="ltr"
        role="group"
        aria-label={words.notJson(line, column)}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 横に長い行を、キーボードでスクロールできるように
        tabIndex={0}
      >
        {[...cut, `${' '.repeat(Math.max(0, column - 1 - from))}^`].join('\n')}
      </pre>
    </div>
  );
}
