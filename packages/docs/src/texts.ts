/**
 * The guide as files to put into a package: `llms.txt` and every page as Markdown. An AI then reads that of the version
 * that is installed, also without a network. Only the original language, and links lead from file to file. The parts have no
 * files: they would be three times as much as the pages, in which an AI can search when it has them on its disk.
 */
import { join, posix, resolve } from 'node:path';

import { deadMarkdown, isFront } from './build/fronts';
import { frontmatter } from './build/markdown';
import type { Docs } from './config';
import { LLMS_FILE, llmsText, mapProse, pageMarkdown } from './llms';
import { originalPages, readSidebar } from './pages';
import { partsOf } from './parts';
import { pathOf } from './paths';

export type GuideTextsOptions = {
  /** The version of the package. */
  version: string;
  /** Where the site of this version is, with a `/` at its end. What is not in the files is there. */
  url: string;
  /** The root of the project, where the paths of the config start. Else the folder it runs in. */
  root?: string;
};

function titleOf(docs: Docs, text: string): string {
  const { data, body } = frontmatter(text);
  if (typeof data['title'] === 'string') return data['title'];
  return /^# (?<title>.+)$/mu.exec(body)?.groups?.['title'] ?? docs.name;
}

/** `../forms.md` instead of the address, for the pages that are among the files. */
function linkedTo(files: ReadonlySet<string>, home: string, file: string, text: string): string {
  const start = new RegExp(String.raw`(?<before>\]\()${RegExp.escape(home)}(?<to>[^\s()#]+)`, 'gu');
  return mapProse(text, (prose) =>
    prose.replaceAll(start, (whole, before: string, to: string) =>
      files.has(to) ? before + posix.relative(posix.dirname(file), to) : whole,
    ),
  );
}

/** The texts by their files: `llms.txt`, `forms.md`. */
export async function guideTexts(
  docs: Docs,
  { version, url: home, root = process.cwd() }: GuideTextsOptions,
): Promise<ReadonlyMap<string, string>> {
  const folder = resolve(root, docs.folder);
  const files = await originalPages(docs, folder);
  const all = await Promise.all(
    files.map(async (file) => [file, await Bun.file(join(folder, file)).text()] as const),
  );
  const fronts = new Set(
    all.filter(([file, text]) => isFront(docs, file, text)).map(([file]) => file),
  );
  const pages = new Map(all.filter(([file]) => !fronts.has(file)));
  const texts = new Map(
    Array.from(
      pages,
      ([file, markdown]) =>
        [
          file,
          pageMarkdown(docs, {
            file,
            title: titleOf(docs, markdown),
            markdown,
            url: home + pathOf(file),
            home,
            version,
            fronts,
            expand: (text) => docs.expand(text, { file, language: docs.code, for: 'ai' }),
          }),
        ] as const,
    ),
  );
  const dead = deadMarkdown(texts, home);
  if (dead.length > 0)
    throw new Error(dead.map(({ page, href }) => `${page}: ${href} leads nowhere`).join('\n'));
  const { parts: options } = docs;
  const parts =
    options === undefined
      ? []
      : partsOf(options, new Map([...pages].filter(([file]) => options.canHave(file))));
  const names = new Map(
    [...Map.groupBy(parts, ({ page }) => `/${page}`)].map(([link, own]) => [
      link,
      own.map(({ name }) => name),
    ]),
  );
  const table = await readSidebar(docs, folder);
  const sections = table.map(({ text, collapsed, items }) => ({
    text,
    collapsed,
    items: items.filter(({ link }) => pages.has(link.slice(1))),
  }));
  const known = new Set(texts.keys());
  return new Map([
    [
      LLMS_FILE,
      llmsText(docs, './', docs.original.description, sections, [], {
        names,
        code: undefined,
        isInPages: true,
      }),
    ],
    ...Array.from(texts, ([file, text]) => [file, linkedTo(known, home, file, text)] as const),
  ]);
}
