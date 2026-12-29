/**
 * Najimu のガイド（docs/）の Markdown に足す読み替え。GitHub ではどちらも見えないか、ただのコードになる。
 * - ```` ```tsx file=src/Save.tsx live ```` … コードの上に、動く見本を出す。`live=320` は高さの下限（開く一覧が隠れないように）
 * - `<!-- props: Button IconButton -->` … props の表を出す
 */
import { basename } from 'node:path';

import { PROPS_JA } from '../../packages/catalog/texts/propsJa';
import { PROPS_ZH } from '../../packages/catalog/texts/propsZh';
import { escapeHtml } from '../guide/escape';
import { translationOf, wordsIn } from '../locales';
import type { Described, Prop } from './props';

/** 説明の訳。英語の説明 → 訳 */
export const DESCRIPTIONS: Record<string, Readonly<Record<string, string>>> = {
  ja: PROPS_JA,
  zh: PROPS_ZH,
};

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

/** 見本の枠。中身は明暗が分かってから、画面（site/view/article.ts）が読み込む */
function exampleFrame(show: string, height: number, locale?: string): string {
  const title = wordsIn(locale).ui.example.replace('{name}', show.slice(show.lastIndexOf('-') + 1));
  const least = String(Math.max(height, 64) + 2);
  return `<iframe class="najimu-example" title="${title}" data-show="${show}" loading="lazy" style="min-height:${least}px"></iframe>\n`;
}

type Token = { type: string; info: string; content: string };

/** 1 ページの印を、見本と表に置き換える。`makeHtml` は HTML のトークンを作る（markdown-it のものをもらう） */
export function withUi<T extends Token>(
  page: string,
  tokens: readonly T[],
  described: () => ReadonlyMap<string, Described>,
  makeHtml: (html: string) => T,
): T[] {
  const { code: locale, source = page } = translationOf(page) ?? {};
  return tokens.flatMap((token) => {
    if (token.type === 'fence') {
      const file = /(?:^| )file=(?<path>\S+)/u.exec(token.info)?.groups?.['path'];
      const live = /(?:^| )live(?:=(?<height>\d+))?(?: |$)/u.exec(token.info);
      if (file === undefined || live === null) return [token];
      const height = Number(live.groups?.['height'] ?? 0);
      return [makeHtml(exampleFrame(exampleKey(source, file), height, locale)), token];
    }
    const names = /^<!-- props: (?<names>[\w ]+) -->\s*$/u.exec(token.content)?.groups?.['names'];
    if (token.type !== 'html_block' || names === undefined) return [token];
    return names.split(' ').map((name) => {
      const found = described().get(name);
      if (found === undefined) throw new Error(`docs/${page}: ${name} は Najimu に無い`);
      return makeHtml(propsTable(found, locale));
    });
  });
}
