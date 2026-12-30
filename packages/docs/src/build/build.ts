/** Writes the whole site, and stops when something in it leads nowhere. */
import { mkdir, readdir, rm } from 'node:fs/promises';
import { join, posix, resolve } from 'node:path';

import { currentChannel, type CurrentChannel } from '../channels';
import { localized, type Docs } from '../config';
import { LLMS_FILE, llmsText } from '../llms';
import { writeMeaning, type PageEntries } from '../meaning/write';
import {
  deadLinks,
  guideOf,
  originalPages,
  readSidebar,
  translationOf,
  type SidebarSection,
} from '../pages';
import { partPath, partsOf, type Part } from '../parts';
import { pathOf } from '../paths';
import { proseEntries, searchEntries, withSynonyms } from '../searchEntries';
import { sitemapOf } from '../sitemap';
import { markdownPath, topOf } from '../view/page';
import { bundle } from './bundle';
import { deadMarkdown } from './fronts';
import { createPages, searchFile, type Built } from './pages';
import { siteOf } from './values';

export type BuildOptions = {
  /** The root of the project, where the paths of the config start. Else the folder it runs in. */
  root?: string;
  /** Which version this is. Else what `channelEnv` put into the environment. */
  channel?: CurrentChannel;
};

export type BuiltSite = {
  /** The folder with the finished site. Other files can be added to it. */
  out: string;
  channel: CurrentChannel;
  /** The files with their HTML: `ja/forms.html`. */
  pages: ReadonlyMap<string, string>;
};

/** For files on the way, in the project so that they find its packages. */
export const cacheOf = (root: string): string => join(root, 'node_modules/.cache/najimu-docs');

/** The pages that no one can get to, as the menu does not have them. The top page has the logo. */
async function unlisted(docs: Docs, folder: string): Promise<string[]> {
  const guides = Object.keys(docs.guides);
  const [pages, ...tables] = await Promise.all([
    originalPages(docs, folder),
    readSidebar(docs, folder),
    ...guides.map((guide) => readSidebar(docs, folder, undefined, guide)),
  ]);
  const sections = tables.flat();
  const listed = new Set(sections.flatMap(({ items }) => items.map(({ link }) => link.slice(1))));
  const tops = new Set(['index.md', ...guides.map((guide) => `${guide}/index.md`)]);
  return pages
    .filter((page) => !tops.has(page) && !listed.has(page))
    .map((page) => {
      const guide = guideOf(docs, page);
      const contents = `${docs.folder}/${guide === undefined ? '' : `${guide}/`}README.md`;
      return `${docs.folder}/${page} is not in ${contents}`;
    });
}

/** Only a folder that a build made is emptied: `out` could be anything. */
async function empty(out: string): Promise<void> {
  const files = await readdir(out).catch((): string[] => []);
  if (files.length > 0 && !files.includes('404.html'))
    throw new Error(`${out} has other files in it. Empty it, or set another folder as \`out\``);
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  // Marks the folder, for the build after one that stopped on the way
  await Bun.write(join(out, '404.html'), '');
}

/** The pictures and videos of the pages, at the same place as beside them. */
async function copyFiles(
  docs: Docs,
  folder: string,
  out: string,
  built: readonly Built[],
): Promise<void> {
  const users = new Map(built.flatMap(({ file, files }) => files.map((path) => [path, file])));
  const lost = await Promise.all(
    Array.from(users, async ([path, page]) => {
      const from = Bun.file(join(folder, path));
      if (docs.folders.some((dir) => path.startsWith(`${dir}/`))) return [];
      if (path.startsWith('../') || !(await from.exists()))
        return [`${page}: there is no ${docs.folder}/${path}`];
      await Bun.write(join(out, path), from);
      return [];
    }),
  );
  if (lost.flat().length > 0) throw new Error(lost.flat().join('\n'));
}

/** A page that has no Markdown goes by its address. */
const linked = (
  sections: readonly SidebarSection[],
  texts: ReadonlyMap<string, string>,
): SidebarSection[] =>
  sections.map(({ items, ...section }) => ({
    ...section,
    items: items.map(({ link, ...item }) => ({
      ...item,
      link: texts.has(link.slice(1)) ? link : `/${pathOf(link.slice(1))}`,
    })),
  }));

/** The parts of one language with their page. */
type Parts = readonly { part: Part; built: Built }[];

/** In every language, the same names. */
function partsIn(docs: Docs, all: readonly Built[]): ReadonlyMap<string | undefined, Parts> {
  const { parts } = docs;
  if (parts === undefined) return new Map();
  const sourceOf = ({ file }: Built): string =>
    (translationOf(docs, file)?.source ?? file).replace(/\.html$/u, '.md');
  const pages = all.filter((one) => !one.page.isFront && parts.canHave(sourceOf(one)));
  const languages = [...Map.groupBy(pages, ({ page }) => page.code)].map(([code, own]) => {
    const built = new Map(own.map((one) => [one.file, one]));
    const found = partsOf(parts, new Map(own.map(({ file, source }) => [file, source])));
    const names = new Set(found.map(({ name }) => name));
    const lost = parts.names().filter((name) => !names.has(name));
    if (lost.length > 0)
      throw new Error(
        `parts: no page${code === undefined ? '' : ` in ${code}`} has ${lost.join(', ')}`,
      );
    return [
      code,
      found.flatMap((part) => {
        const one = built.get(part.page);
        return one === undefined ? [] : [{ part, built: one }];
      }),
    ] as const;
  });
  return new Map(languages);
}

/** The names by the link of their page in the table of contents. */
const namesByLink = (parts: Parts): Map<string, string[]> =>
  new Map(
    [...Map.groupBy(parts, ({ built }) => `/${markdownPath(built.page.path)}`)].map(
      ([link, own]) => [link, own.map(({ part }) => part.name)],
    ),
  );

/** The lists for an AI, one for each language. */
const writeLlms = (
  docs: Docs,
  folder: string,
  out: string,
  home: string,
  texts: ReadonlyMap<string, string>,
  parts: ReadonlyMap<string | undefined, Parts>,
): Promise<unknown> =>
  Promise.all(
    [undefined, ...Object.keys(docs.translations)].map(async (code) => {
      const language = code === undefined ? docs.original : docs.translations[code];
      const guides = Object.entries(docs.guides).map(([key, { name, description }]) => ({
        key,
        name,
        summary: localized(description, code ?? docs.code, docs.code),
        href: `${home}${posix.join(code ?? '', key, LLMS_FILE)}`,
      }));
      const table = await Bun.file(join(folder, 'README.md')).exists();
      const own = { names: namesByLink(parts.get(code) ?? []), code };
      const sections = table || guides.length === 0 ? await readSidebar(docs, folder, code) : [];
      await Promise.all([
        Bun.write(
          join(out, code ?? '', LLMS_FILE),
          llmsText(docs, home, language?.description ?? '', linked(sections, texts), guides, own),
        ),
        ...guides.map(async ({ key, name, summary }) => {
          const pages = await readSidebar(docs, folder, code, key);
          await Bun.write(
            join(out, code ?? '', key, LLMS_FILE),
            llmsText({ name }, home, summary, linked(pages, texts), [], own),
          );
        }),
      ]);
    }),
  );

/** The file for the search in one language. */
function searchIn(docs: Docs, code: string | undefined, all: readonly Built[]): string {
  const { synonyms } = docs;
  const entries = all
    .filter(({ page }) => page.code === code)
    .flatMap(({ page, text }) => searchEntries(page.path, page.title, text));
  // A translation may be behind, so only the original has to have them all
  const ids = new Set(code === undefined ? entries.map(({ id }) => id) : Object.keys(synonyms));
  const lost = Object.keys(synonyms).filter((id) => !ids.has(id));
  if (lost.length > 0)
    throw new Error(`search.synonyms: there is no page or heading ${lost.join(', ')}`);
  return JSON.stringify(withSynonyms(entries, synonyms, code));
}

/** What can be found by its meaning, page by page. */
function meanings(
  docs: Docs,
  hasMeaning: (page: string) => boolean,
  all: readonly Built[],
): PageEntries[] {
  const sourceOf = (file: string): string =>
    (translationOf(docs, file)?.source ?? file).replace(/\.html$/u, '.md');
  const pages = Map.groupBy(all, ({ file }) => sourceOf(file));
  return [...pages].flatMap(([source, own]) =>
    hasMeaning(source)
      ? [
          new Map(
            own.map(({ page, text }) => [
              page.code ?? docs.code,
              proseEntries(page.path, page.title, text),
            ]),
          ),
        ]
      : [],
  );
}

export async function buildDocs(docs: Docs, options: BuildOptions = {}): Promise<BuiltSite> {
  const { root = process.cwd(), channel = currentChannel(docs, process.env) } = options;
  const out = resolve(root, docs.out);
  const folder = resolve(root, docs.folder);
  const lost = await unlisted(docs, folder);
  if (lost.length > 0) throw new Error(lost.join('\n'));
  await empty(out);
  const site = await siteOf(docs, root);
  const cache = cacheOf(root);
  const [assets, pages] = await Promise.all([
    bundle(docs, site, { root, out, cache, meaning: docs.hasMeaning !== undefined }),
    createPages(docs, { root, channel, site }),
  ]);
  const files = await pages.list();
  const built = await Promise.all(files.map(pages.build));
  const drawn = new Map(built.map(({ file, draw }) => [file, draw(assets)] as const));
  const texts = new Map(
    built.flatMap(({ page, markdown }) => {
      const text = markdown();
      return text === undefined ? [] : [[markdownPath(page.path), text] as const];
    }),
  );
  const parts = partsIn(docs, built);
  const partTexts = new Map(
    [...parts].flatMap(([code, own]) =>
      own.map(({ part, built: page }) => [partPath(part.name, code), page.part(part)] as const),
    ),
  );
  const home = docs.url + channel.path;
  await Promise.all([
    ...[...drawn, ...texts, ...partTexts, ['404.html', pages.missing(assets)] as const].map(
      ([file, text]) => Bun.write(join(out, file), text),
    ),
    ...[undefined, ...Object.keys(docs.translations)].map((code) =>
      Bun.write(join(out, searchFile(docs, code)), searchIn(docs, code, built)),
    ),
    writeLlms(docs, folder, out, home, texts, parts),
    copyFiles(docs, folder, out, built),
    ...(docs.hasMeaning === undefined
      ? []
      : [
          writeMeaning(meanings(docs, docs.hasMeaning, built), { original: docs.code, out, cache }),
        ]),
    // Only the root is for search engines: the other channels have the same pages
    ...(channel.path === ''
      ? [
          Bun.write(
            join(out, 'sitemap.xml'),
            sitemapOf(
              docs,
              built.map(({ page }) => page),
            ),
          ),
        ]
      : []),
  ]);
  const lists = built.map(({ page }) => topOf({ ...page, base: '' }) + LLMS_FILE);
  const dead = [
    ...deadLinks(docs, drawn, docs.base + channel.path, [...texts.keys(), ...lists]),
    ...deadMarkdown(new Map([...texts, ...partTexts]), home),
  ];
  if (dead.length > 0)
    throw new Error(dead.map(({ page, href }) => `${page}: ${href} leads nowhere`).join('\n'));
  return { out, channel, pages: drawn };
}
