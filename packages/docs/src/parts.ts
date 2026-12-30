/**
 * What the pages explain by its name, such as `Button`, and each of them as a short Markdown of its own: an AI that wants
 * one component then reads its sections and not the whole page.
 */
import type { Docs } from './config';
import { slugify } from './pages';

/**
 * The folder on the site: `parts/Button.md`, `ja/parts/Button.md`. `colorScale` and `ColorScale` are two files, so a disk that
 * does not tell them apart, as on a Mac, keeps only one of them.
 */
export const PARTS = 'parts';

export const partPath = (name: string, code?: string): string =>
  `${code === undefined ? '' : `${code}/`}${PARTS}/${name}.md`;

/** A page in pieces: what is before its first `##`, and one for each `##` and `###`. */
type Piece = {
  text: string;
  /** Where its `##` is among the pieces. That of the start of the page is undefined. */
  section: number | undefined;
};

/** Headings in code are not headings. */
function piecesOf(markdown: string): Piece[] {
  const pieces: { lines: string[]; section: number | undefined }[] = [
    { lines: [], section: undefined },
  ];
  let fence: string | undefined;
  markdown.split('\n').forEach((line) => {
    const mark = /^`{3,}/u.exec(line)?.[0];
    if (fence === undefined) {
      fence = mark;
      const level = /^(?<level>#{2,3}) /u.exec(line)?.groups?.['level'];
      if (level !== undefined) {
        const section = level === '##' ? pieces.length : pieces.at(-1)?.section;
        pieces.push({ lines: [], section });
      }
    } else if (line === fence) fence = undefined;
    pieces.at(-1)?.lines.push(line);
  });
  return pieces.map(({ lines, section }) => ({ text: lines.join('\n'), section }));
}

/** The start of a page up to the first code about one of the `others`: what to install, and which of them is for what. */
function withoutCodeOf(others: readonly string[], text: string): string {
  const code = [...text.matchAll(/^(?<mark>`{3,})[^\n]*\n[\s\S]*?^\k<mark>$/gmu)].find(([block]) =>
    others.some((name) => countOf(block, name) > 0),
  );
  return code === undefined ? text : text.slice(0, code.index);
}

const headingOf = (text: string): string => /^#{2,3} (?<heading>.*)/u.exec(text)?.[1] ?? '';

/** The `#…` of a piece, without the number that a heading gets where it is there twice. */
function hashOf(text: string): string {
  const heading = headingOf(text);
  return /\{#(?<id>[^}\s]+)\}\s*$/u.exec(heading)?.[1] ?? slugify(heading);
}

const wordOf = (name: string): RegExp =>
  new RegExp(String.raw`(?<![\w$])${RegExp.escape(name)}(?![\w$])`, 'gu');
const countOf = (text: string, name: string): number => [...text.matchAll(wordOf(name))].length;

/** What a text says about a name counts before the code that only uses it. */
function weightOf(text: string, name: string): number {
  const said = text.split(`\`${name}\``).length - 1;
  return said * 1000 + countOf(text, name);
}

/** The first one with the most, or undefined where none has any. */
function most<Item>(items: readonly Item[], of: (item: Item) => number): Item | undefined {
  const highest = Math.max(0, ...items.map(of));
  return highest === 0 ? undefined : items.find((item) => of(item) === highest);
}

export type Part = {
  name: string;
  /** The page it is on, like the keys of `pages`. */
  page: string;
  /** Its heading on that page. Empty for the start of the page. */
  hash: string;
  /** Its sections, as the page and `write` have them. */
  markdown: string;
};

/**
 * Finds each name on the page that `isAbout` it, else on the one that has it most, and takes its sections from there.
 * `pages` are the texts by their files, in one language. The parts come in the order of the pages.
 */
export function partsOf(
  { names, isAbout, write }: NonNullable<Docs['parts']>,
  pages: ReadonlyMap<string, string>,
): Part[] {
  const all = Array.from(pages, ([page, text]) => ({ page, text, pieces: piecesOf(text) }));
  const found = names().flatMap((name) => {
    const has = all.filter(({ text }) => text.includes(name));
    const page =
      has.find(({ pieces }) => pieces.some(({ text }) => isAbout(name, text))) ??
      most(has, ({ text }) => weightOf(text, name));
    if (page === undefined) return [];
    const { pieces } = page;
    const own = pieces.flatMap(({ text }, i) => (isAbout(name, text) ? [i] : []));
    // The start of a page names everything on it
    const main = most([...pieces.keys()].slice(1), (i) => weightOf(pieces[i]?.text ?? '', name));
    return [{ name, page, own, main: main ?? 0 }];
  });
  // Where each piece belongs, to leave out what is about others only
  const owners = new Map(all.map(({ page }) => [page, new Map<number, string[]>()] as const));
  found.forEach(({ name, page, own, main }) => {
    const places = owners.get(page.page);
    (own.length > 0 ? own : [main]).forEach((i) => {
      places?.set(i, [...(places.get(i) ?? []), name]);
    });
  });
  const parts = found.map(({ name, page: { page, pieces }, own, main }) => {
    const sections = new Set([...own, main].map((i) => pieces[i]?.section));
    const isKept = ({ text, section }: Piece, i: number): boolean => {
      if (section !== undefined && !sections.has(section)) return false;
      const others = owners.get(page)?.get(i) ?? [];
      return others.length === 0 || countOf(text, name) > 0 || own.includes(i);
    };
    const markdown = pieces.flatMap((piece, i) => {
      if (isKept(piece, i)) return [piece.text];
      if (i === 0) return [withoutCodeOf(owners.get(page)?.get(0) ?? [], piece.text)];
      // The heading stays above what is below it
      return sections.has(i) && i === piece.section ? [piece.text.split('\n', 1)[0] ?? '', ''] : [];
    });
    const first = Math.min(...own, main);
    return {
      name,
      page,
      hash: hashOf(pieces[first]?.text ?? ''),
      markdown: write(name, markdown.join('\n')),
      at: first,
    };
  });
  const files = [...pages.keys()];
  return parts
    .toSorted((a, b) => files.indexOf(a.page) - files.indexOf(b.page) || a.at - b.at)
    .map(({ name, page, hash, markdown }) => ({ name, page, hash, markdown }));
}
