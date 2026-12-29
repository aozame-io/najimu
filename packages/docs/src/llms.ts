/**
 * The documentation for an AI, in every language.
 *
 * - `llms.txt`: the list of the pages (https://llmstxt.org), from the table of contents
 * - every page as Markdown, with whole addresses for its links. `llms.txt` links to them
 */
import { posix } from 'node:path';

import type { Docs } from './config';
import { siteHref, type SidebarSection } from './pages';

/** The name of the file. A translated one is in the folder of its language. */
export const LLMS_FILE = 'llms.txt';

export type LlmsGuide = { name: string; summary: string; href: string };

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
): string {
  const blocks = sections.map(({ text, items }) =>
    [
      `## ${text}`,
      '',
      ...items.map((item) => `- [${item.text}](${home}${item.link.slice(1)})`),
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
  /** Changes the text that is not code before anything else, such as marks of the project's own. */
  expand?: (text: string) => string;
};

/** Opens from wherever it is pasted. A page of the site stays Markdown there. */
function absolute(docs: Docs, href: string, { file, home }: MarkdownSource): string {
  const to = siteHref(docs, file, href) ?? href;
  if (/^(?:[a-z][\w+.-]*:|[#/])/iu.test(to)) return to.startsWith('/') ? href : to;
  return home + posix.join(posix.dirname(file), to);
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

/** A page as Markdown. Its head says which page of which version it is. */
export function pageMarkdown(docs: Docs, source: MarkdownSource): string {
  const { title, url, version, markdown } = source;
  // Every second part is code
  const parts = markdown.split(/^(?<fence>(?<mark>`{3,})[^\n]*\n[\s\S]*?^\k<mark>)$/gmu);
  const body = parts
    // The named mark comes after each code as a part of its own
    .filter((_, i) => i % 3 !== 2)
    .map((part, i) => (i % 2 === 1 ? part : proseOf(docs, part, source)))
    .join('')
    .replaceAll(/\n{3,}/gu, '\n\n')
    .trim();
  return [
    '---',
    `title: ${JSON.stringify(title)}`,
    `url: ${url}`,
    ...(version === undefined ? [] : [`${docs.key}: ${version}`]),
    '---',
    '',
    body,
    '',
  ].join('\n');
}
