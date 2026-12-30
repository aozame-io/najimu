/**
 * Najimu のガイド（docs/）の Markdown に足す読み替え。GitHub ではどちらも見えないか、ただのコードになる。
 * - ```` ```tsx file=src/Save.tsx live ```` … コードの上に、動く見本を出す。`live=320` は高さの下限（開く一覧が隠れないように）
 * - `<!-- props: Button IconButton -->` … props の表を出す
 */
import { basename } from 'node:path';

import { escapeHtml } from '@najimu/docs';

import { PROPS } from '../../catalog/texts/props';
import { translationOf, wordsIn } from '../locales';
import { parseBlocks } from './blocks';
import type { Described, Prop } from './props';
import { noteLines, type TypeNotes } from './typeNotes';

/** 説明の訳。英語の説明 → 訳 */
export const DESCRIPTIONS = PROPS;

/** 見本の名前。`components/buttons.md` の `src/Save.tsx` → `components-buttons-Save` */
export const exampleKey = (page: string, file?: string): string =>
  [
    ...page.replace(/\.md$/u, '').split('/'),
    ...(file === undefined ? [] : [basename(file, '.tsx')]),
  ].join('-');

const escape = (text: string): string => escapeHtml(text).replaceAll('\n', ' ');
const code = (text: string): string => `<code>${escape(text)}</code>`;
/** 説明の中の `…` をコードにする */
const inline = (text: string): string =>
  text
    .split('`')
    .map((part, index) => (index % 2 === 1 ? code(part) : escape(part)))
    .join('');

/** 1 つの部品か型の表 */
function propsTable({ name, props, element }: Described, locale?: string): string {
  const text = wordsIn(locale).ui;
  const translated = DESCRIPTIONS[locale ?? ''] ?? {};
  const row = (prop: Prop): string => {
    const description = translated[prop.description] ?? prop.description;
    const lang = locale !== undefined && description === prop.description ? ' lang="en"' : '';
    return [
      `<tr><td>${code(prop.name)}${prop.required ? ` <em>${text.required}</em>` : ''}</td>`,
      `<td>${code(prop.type)}</td>`,
      `<td>${prop.fallback === undefined ? '' : code(prop.fallback)}</td>`,
      `<td${lang}>${inline(description)}</td></tr>`,
    ].join('');
  };
  const rest =
    element === undefined ? '' : `<p>${inline(text.element.replace('{element}', element))}</p>`;
  if (props.length === 0) return `<div class="najimu-props">${rest}</div>`;
  const heads = [text.prop, text.type, text.fallback, text.description]
    .map((head) => `<th scope="col">${head}</th>`)
    .join('');
  return [
    `<div class="najimu-props"><div class="najimu-scroll" role="region" aria-label="${name}" tabindex="0"><table><caption>${code(name)}</caption>`,
    `<thead><tr>${heads}</tr></thead><tbody>${props.map(row).join('')}</tbody></table></div>${rest}</div>\n`,
  ].join('');
}

/** 動く見本を、コードの前の行に足す（apps/site/view/liveExample.tsx）。`live` のコードの無いページはそのまま */
function withExamples(page: string, markdown: string): string {
  const live = new Map(
    parseBlocks(page, markdown).flatMap(({ line, attrs }) => {
      const [file, height] = [attrs.get('file'), attrs.get('live')];
      return file === undefined || height === undefined
        ? []
        : [
            [
              line,
              `<LiveExample show="${exampleKey(page, file)}" height="${String(Number(height))}" />\n\n`,
            ] as const,
          ];
    }),
  );
  return markdown
    .split('\n')
    .map((line, i) => `${live.get(i + 1) ?? ''}${line}`)
    .join('\n');
}

/** 1 ページの印を、見本と表に置き換える */
export function withUi(
  file: string,
  markdown: string,
  described: () => ReadonlyMap<string, Described>,
  types?: TypeNotes,
): string {
  const { code: language, source = file } = translationOf(file) ?? {};
  return withExamples(source, markdown).replaceAll(
    /^<!-- props: (?<names>[\w ]+) -->$/gmu,
    (_, names: string) =>
      names
        .split(' ')
        .map((name) => {
          const found = described().get(name);
          if (found === undefined) throw new Error(`docs/${file}: ${name} は Najimu に無い`);
          const notes = noteLines(types, file, name);
          const table = propsTable(found, language);
          // 型のリンクも、本文のリンクと同じに解決されるように、Markdown のまま渡す
          return notes === '' ? table : `${table}\n${notes}\n\n`;
        })
        .join(''),
  );
}
