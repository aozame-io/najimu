/**
 * The documentation for an AI, in every language.
 *
 * - `llms.txt`: the list of the pages (https://llmstxt.org), from the table of contents
 * - every page as Markdown, with whole addresses for its links. `llms.txt` links to them
 */
import { posix } from 'node:path';

import type { Docs } from './config';
import { siteHref, type SidebarSection } from './pages';
import { PARTS } from './parts';
import { pathOf } from './paths';

export { LLMS_FILE } from './view/page';

export type LlmsGuide = { name: string; summary: string; href: string };

/** Behind the link of a page: what it is about, and the names it explains. */
function aboutOf(about: string | undefined, names: readonly string[]): string {
  const said = [
    ...(about === undefined ? [] : [about]),
    ...(names.length === 0 ? [] : [names.map((name) => `\`${name}\``).join(', ')]),
  ];
  return said.length === 0 ? '' : `: ${said.join(' — ')}`;
}

/** How to read one part. `code` is the language of the list. */
function partsLine(home: string, code: string | undefined, [example]: readonly string[]): string[] {
  if (example === undefined) return [];
  const folder = `${home}${code === undefined ? '' : `${code}/`}${PARTS}/`;
  return [
    `The names in code are what a page explains. To read about one of them without the rest of its page, open ${folder}{name}.md, such as ${folder}${example}.md`,
    '',
  ];
}

export type LlmsParts = {
  /** The names by the `link` of their page. */
  names: ReadonlyMap<string, readonly string[]>;
  code: string | undefined;
  /** The parts have no files of their own. */
  isInPages?: boolean;
};
const NO_PARTS: LlmsParts = { names: new Map(), code: undefined };

/**
 * `home` is the address of this build, and `summary` one sentence about the project. `guides` have a list of their own,
 * and this one leads to them.
 */
export function llmsText(
  { name }: Pick<Docs, 'name'>,
  home: string,
  summary: string,
  sections: readonly SidebarSection[],
  guides: readonly LlmsGuide[] = [],
  { names, code, isInPages = false }: LlmsParts = NO_PARTS,
): string {
  const blocks = sections.map(({ text, items }) =>
    [
      `## ${text}`,
      '',
      ...items.map(
        ({ text: title, link, about }) =>
          `- [${title}](${home}${link.slice(1)})${aboutOf(about, names.get(link) ?? [])}`,
      ),
    ].join('\n'),
  );
  return [
    `# ${name}`,
    '',
    `> ${summary}`,
    '',
    ...(guides.length === 0
      ? []
      : [
          'Each guide has a list of its pages:',
          '',
          ...guides.map((guide) => `- [${guide.name}](${guide.href}): ${guide.summary}`),
          '',
        ]),
    ...(blocks.length === 0
      ? []
      : [
          'Every link below is a page of the documentation as Markdown.',
          '',
          ...(isInPages && names.size > 0
            ? [
                'The names in code are what a page explains. Search in that page for one of them.',
                '',
              ]
            : partsLine(
                home,
                code,
                sections.flatMap(({ items }) => items.flatMap(({ link }) => names.get(link) ?? [])),
              )),
          blocks.join('\n\n'),
          '',
        ]),
  ].join('\n');
}

export type MarkdownSource = {
  /** From the folder of the pages: `ja/forms.md`. */
  file: string;
  title: string;
  markdown: string;
  /** The address of this build, with a `/` at its end. */
  home: string;
  /** The address of the page. */
  url: string;
  /** Undefined where the site does not say. */
  version: string | undefined;
  /** The name of its guide, on a site with several. */
  guide?: string | undefined;
  /** The pages it links to that have no Markdown, as files like `file`. */
  fronts?: ReadonlySet<string>;
  /** For a part of a page: the whole page as Markdown, where links to a heading go. */
  whole?: string;
  /** Changes the text that is not code before anything else, such as marks of the project's own. */
  expand?: (text: string) => string;
};

/** Opens from wherever it is pasted. A page of the site stays Markdown there. */
function absolute(docs: Docs, href: string, { file, home, fronts, whole }: MarkdownSource): string {
  if (whole !== undefined && href.startsWith('#')) return whole + href;
  const to = siteHref(docs, file, href) ?? href;
  if (/^(?:[a-z][\w+.-]*:|[#/])/iu.test(to)) return to.startsWith('/') ? href : to;
  const [path = '', hash] = to.split('#');
  const target = posix.join(posix.dirname(file), path);
  const place = fronts?.has(target) === true ? pathOf(target) : target;
  return `${home}${place}${hash === undefined ? '' : `#${hash}`}`;
}

/** Without what is only for the site or only for GitHub */
const proseOf = (docs: Docs, text: string, source: MarkdownSource): string =>
  (source.expand?.(text) ?? text)
    .replaceAll(
      /^<!-- translated from: .*-->$|^<[A-Z][^<>]* \/>$|^<div class="(?:[\w-]+-)?github-only">$|^<\/div>$/gmu,
      '',
    )
    .replaceAll(/^(?<heading>#+ .*?) \{#[^}\s]+\}$/gmu, '$<heading>')
    .replaceAll(
      /\]\((?<href>[^\s()]+)\)/gu,
      (_, href: string) => `](${absolute(docs, href, source)})`,
    );

/** Every second part is code. */
const partsOf = (markdown: string): string[] =>
  markdown
    .split(/^(?<fence>(?<mark>`{3,})[^\n]*\n[\s\S]*?^\k<mark>)$/gmu)
    // The named mark comes after each code as a part of its own
    .filter((_, i) => i % 3 !== 2);

export const outsideCode = (markdown: string): string[] =>
  partsOf(markdown).filter((_, i) => i % 2 === 0);

/** Changes what is not code. */
export const mapProse = (markdown: string, change: (text: string) => string): string =>
  partsOf(markdown)
    .map((part, i) => (i % 2 === 1 ? part : change(part)))
    .join('');

/** A page as Markdown. Its head says which page of which guide and version it is. */
export function pageMarkdown(docs: Docs, source: MarkdownSource): string {
  const { title, url, version, guide, markdown, whole } = source;
  const body = mapProse(markdown, (part) => proseOf(docs, part, source))
    .replaceAll(/\n{3,}/gu, '\n\n')
    .trim();
  return [
    '---',
    `title: ${JSON.stringify(title)}`,
    `url: ${url}`,
    ...(whole === undefined ? [] : [`page: ${whole}`]),
    ...(guide === undefined ? [] : [`guide: ${JSON.stringify(guide)}`]),
    ...(version === undefined ? [] : [`${docs.key}: ${version}`]),
    '---',
    '',
    body,
    '',
  ].join('\n');
}
