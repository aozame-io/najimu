/**
 * llms.txt: サイトのページの一覧を、AI が読む形（https://llmstxt.org）で出す。リンク先は HTML ではなく、
 * docs/ の Markdown に props の表を足して置いたもの。ページは目次（README.md）から拾うので、足すものは無い。
 * 英語（原文）だけを載せる。
 */
import type { SidebarSection } from './docs';
import { ENGLISH } from './locales';
import type { Described } from './ui/props';

/** ビルドした出力に置く名前 */
export const LLMS_FILE = 'llms.txt';

/** llms.txt の中身。`home` はこのビルドを置く URL（末尾は `/`） */
export function llmsText(
  home: string,
  summary: string,
  sections: readonly SidebarSection[],
): string {
  const blocks = sections.map(({ text, items }) =>
    [
      `## ${text}`,
      '',
      ...items.map((item) => `- [${item.text}](${home}${item.link.slice(1)})`),
    ].join('\n'),
  );
  return [
    '# Najimu',
    '',
    `> ${summary}`,
    '',
    'Every link below is a page of the documentation as Markdown.',
    '',
    blocks.join('\n\n'),
    '',
  ].join('\n');
}

/** llms.txt から行けるページ（docs/ からのパス）。この Markdown を出力に置く */
export const llmsPages = (sections: readonly SidebarSection[]): string[] => [
  ...new Set(sections.flatMap(({ items }) => items.map(({ link }) => link.slice(1)))),
];

/** 表の 1 マス。`|` は、コードの中でも区切りとして読まれる */
const cell = (text: string): string => text.replaceAll('|', String.raw`\|`);
const code = (text: string): string => `\`${text}\``;

function propsMarkdown({ name, props, element }: Described): string {
  const { ui } = ENGLISH;
  const rows = props.map((prop) =>
    [
      `${code(prop.name)}${prop.required ? ` (${ui.required})` : ''}`,
      code(prop.type),
      prop.fallback === undefined ? '' : code(prop.fallback),
      prop.description,
    ]
      .map(cell)
      .join(' | '),
  );
  const heads = [ui.prop, ui.type, ui.fallback, ui.description];
  const table = [heads.join(' | '), heads.map(() => '---').join(' | '), ...rows];
  return [
    `Props of ${code(name)}:`,
    ...(rows.length === 0 ? [] : [table.map((row) => `| ${row} |`).join('\n')]),
    ...(element === undefined ? [] : [ui.element.replace('{element}', element)]),
  ].join('\n\n');
}

/** 1 ページの Markdown。`<!-- props: … -->` を、サイトと同じ中身の表にする。AI は HTML の表を見ない */
export const withProps = (markdown: string, described: ReadonlyMap<string, Described>): string =>
  markdown.replaceAll(/^<!-- props: (?<names>[\w ]+) -->$/gmu, (_, names: string) =>
    names
      .split(' ')
      .flatMap((name) => described.get(name) ?? [])
      .map(propsMarkdown)
      .join('\n\n'),
  );
