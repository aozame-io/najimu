/**
 * AI が読むガイド。どの言語にもある。
 * - llms.txt: ページの一覧（https://llmstxt.org）。目次（README.md）から拾うので、足すものは無い
 * - ページごとの Markdown: docs/ のページに props の表を足し、リンクを絶対 URL にしたもの。llms.txt のリンク先で、
 *   ページの「ページをコピー」がコピーするのもこれ
 */
import { posix } from 'node:path';

import { siteHref, type SidebarSection } from './docs';
import { wordsIn } from './locales';
import { DESCRIPTIONS } from './ui/markdown';
import type { Described } from './ui/props';

/** ビルドした出力に置く名前。訳のものは、言語のフォルダーに置く */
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

/** 表の 1 マス。`|` は、コードの中でも区切りとして読まれる */
const cell = (text: string): string => text.replaceAll('|', String.raw`\|`).replaceAll('\n', ' ');
const code = (text: string): string => `\`${text}\``;

function propsMarkdown({ name, props, element }: Described, locale?: string): string {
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
  ].join('\n\n');
}

type Source = {
  /** docs/ からのパス（`ja/forms.md`） */
  file: string;
  /** 英語は無い */
  code?: string | undefined;
  title: string;
  markdown: string;
  described: () => ReadonlyMap<string, Described>;
  /** このビルドを置く URL（末尾は `/`） */
  home: string;
  /** そのページの URL */
  url: string;
  /** まだ npm に出していない main は undefined */
  version: string | undefined;
};

/** ページの外に貼っても開けるリンク。自分のページの Markdown へは Markdown のまま、ほかはそのまま */
function absolute(href: string, { file, home }: Source): string {
  const to = siteHref(file, href) ?? href;
  if (/^(?:[a-z][\w+.-]*:|[#/])/iu.test(to)) return to.startsWith('/') ? href : to;
  return home + posix.join(posix.dirname(file), to);
}

/** コードでない所の、画面と GitHub のためだけの印を消し、props の印を表にする */
const proseOf = (text: string, source: Source): string =>
  text
    .replaceAll(/^<!-- props: (?<names>[\w ]+) -->$/gmu, (_, names: string) =>
      names
        .split(' ')
        .flatMap((name) => source.described().get(name) ?? [])
        .map((one) => propsMarkdown(one, source.code))
        .join('\n\n'),
    )
    .replaceAll(
      /^<!-- translated from: .*-->$|^<\w+ \/>$|^<div class="najimu-github-only">$|^<\/div>$/gmu,
      '',
    )
    .replaceAll(/^(?<heading>#+ .*?) \{#[^}\s]+\}$/gmu, '$<heading>')
    .replaceAll(/\]\((?<href>[^\s()]+)\)/gu, (_, href: string) => `](${absolute(href, source)})`);

/** 1 ページの Markdown。頭に、どの版のどのページかを書く */
export function pageMarkdown(source: Source): string {
  const { title, url, version, markdown } = source;
  // 奇数番目がコード
  const parts = markdown.split(/^(?<fence>(?<mark>`{3,})[^\n]*\n[\s\S]*?^\k<mark>)$/gmu);
  const body = parts
    // 名前の付いた印（mark）の分が、コードの後ろに 1 つずつ入る
    .filter((_, i) => i % 3 !== 2)
    .map((part, i) => (i % 2 === 1 ? part : proseOf(part, source)))
    .join('')
    .replaceAll(/\n{3,}/gu, '\n\n')
    .trim();
  return [
    '---',
    `title: ${JSON.stringify(title)}`,
    `url: ${url}`,
    `najimu: ${version ?? 'main (not released on npm yet)'}`,
    '---',
    '',
    body,
    '',
  ].join('\n');
}
