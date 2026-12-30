/**
 * AI が読むガイドのうち、Najimu だけのもの: props の印（`<!-- props: Button -->`）を Markdown の表にする。
 * llms.txt とページごとの Markdown は packages/docs/src/llms.ts が作る。
 */
import { translationOf, wordsIn } from './locales';
import { DESCRIPTIONS } from './ui/markdown';
import type { Described } from './ui/props';
import { noteLines, type TypeNotes } from './ui/typeNotes';

/** 表の 1 マス。`|` は、コードの中でも区切りとして読まれる */
const cell = (text: string): string => text.replaceAll('|', String.raw`\|`).replaceAll('\n', ' ');
const code = (text: string): string => `\`${text}\``;

function propsMarkdown(
  { name, props, element }: Described,
  notes: string,
  locale?: string,
): string {
  const { ui } = wordsIn(locale);
  const translated = DESCRIPTIONS[locale ?? ''] ?? {};
  const rows = props.map((prop) =>
    [
      `${code(prop.name)}${prop.required ? ` (${ui.required})` : ''}`,
      code(prop.type),
      prop.fallback === undefined ? '' : code(prop.fallback),
      translated[prop.description] ?? prop.description,
    ]
      .map(cell)
      .join(' | '),
  );
  const heads = [ui.prop, ui.type, ui.fallback, ui.description];
  const table = [heads.join(' | '), heads.map(() => '---').join(' | '), ...rows];
  return [
    ui.propsOf.replace('{name}', code(name)),
    ...(rows.length === 0 ? [] : [table.map((row) => `| ${row} |`).join('\n')]),
    ...(element === undefined ? [] : [ui.element.replace('{element}', element)]),
    ...(notes === '' ? [] : [notes]),
  ].join('\n\n');
}

/** `file` のページの props の印を表にする関数。`types` があれば、表に出てくる型も説明する */
export function expandProps(
  described: () => ReadonlyMap<string, Described>,
  file: string,
  types?: TypeNotes,
): (text: string) => string {
  const locale = translationOf(file)?.code;
  return (text) =>
    text.replaceAll(/^<!-- props: (?<names>[\w ]+) -->$/gmu, (_, names: string) =>
      names
        .split(' ')
        .flatMap((name) => described().get(name) ?? [])
        .map((one) => propsMarkdown(one, noteLines(types, file, one.name), locale))
        .join('\n\n'),
    );
}
