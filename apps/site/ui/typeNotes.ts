/**
 * props の表に出てくる型のうち、その場に表の無いものを、表のすぐ下で説明する。型の名前だけでは、何を渡せるのか分からない。
 * 1 行で言えるもの（`CameraError`）は中身を、ほかのページに表のあるもの（`Comments`）はそのページを出す。
 * どちらでもないものは `lost` に入り、tests/site/guideGaps.test.ts が落とす。
 */
import { posix } from 'node:path';

import { translationOf } from '../locales';
import type { Described } from './props';

/** 型の書き方に出てくる名前。`'M'` のような文字列の中は見ない */
const NAMES = /(?<!['\w.])[A-Z][A-Za-z]+\b/gu;

type TypeNote = { name: string; short: string } | { name: string; page: string };
type AllDescribed = ReadonlyMap<string, Described>;

/** 印（`<!-- props: Button IconButton -->`）の名前を、書いてある順に */
export const markedIn = (markdown: string): string[] =>
  [...markdown.matchAll(/^<!-- props: (?<names>[\w ]+) -->$/gmu)].flatMap(
    ({ groups }) => groups?.['names']?.split(' ') ?? [],
  );

/** `XProps` の表は、部品 `X` の表でもある */
const pageOf = (name: string, tables: ReadonlyMap<string, string>): string | undefined =>
  [name, `${name}Props`, name.replace(/Props$/u, '')]
    .values()
    .map((one) => tables.get(one))
    .find((page) => page !== undefined);

export type TypeNotes = {
  /** ページの題名。`ja/forms.md` なら日本語のもの */
  titleOf: (file: string) => string;
  /** その名前の表の下に出すもの。同じページでは、最初に出てきた表にだけ付ける */
  of: (page: string, name: string) => readonly TypeNote[];
  /** 型の書き方の中で、ガイドのどこにも説明の無い名前 */
  lostIn: (text: string) => string[];
};

/** `files` は docs/ の全部の Markdown。どの型の表がどこにあるかは、英語のページで見る */
export function createTypeNotes(
  described: () => AllDescribed,
  files: ReadonlyMap<string, string>,
): TypeNotes {
  const pages = new Map([...files].filter(([file]) => translationOf(file) === undefined));
  // 同じ名前の表が 2 つのページにあれば、最初のもの
  const tables = new Map(
    [...pages]
      .flatMap(([page, text]) => markedIn(text).map((name) => [name, page] as const))
      .toReversed(),
  );
  const walk = (text: string, page: string, onNote: (note: TypeNote | string) => boolean): void => {
    [...text.matchAll(NAMES)].forEach(([name]) => {
      const found = described().get(name);
      if (found === undefined) return;
      const home = pageOf(name, tables);
      if (home === page) return;
      if (home !== undefined) onNote({ name, page: home });
      else if (found.short === undefined) onNote(name);
      else if (onNote({ name, short: found.short })) walk(found.short, page, onNote);
    });
  };
  const notesOn = (page: string): Map<string, TypeNote[]> => {
    const seen = new Set<string>();
    const names = markedIn(pages.get(page) ?? '');
    // ほかのページにも表があって、このページの表の方が後のもの
    const own = new Set(
      names.flatMap((name) => [name, `${name}Props`, name.replace(/Props$/u, '')]),
    );
    return new Map(
      names.map((table) => {
        const notes: TypeNote[] = [];
        described()
          .get(table)
          ?.props.forEach(({ type }) => {
            walk(type, page, (note) => {
              if (typeof note === 'string' || seen.has(note.name) || own.has(note.name))
                return false;
              seen.add(note.name);
              notes.push(note);
              return true;
            });
          });
        return [table, notes];
      }),
    );
  };
  const made = new Map<string, Map<string, TypeNote[]>>();
  return {
    titleOf: (file) =>
      /^# (?<title>.+?)(?: \{#[^}]+\})?$/mu.exec(files.get(file) ?? '')?.groups?.['title'] ?? file,
    of: (page, name) => {
      const notes = made.get(page) ?? notesOn(page);
      made.set(page, notes);
      return notes.get(name) ?? [];
    },
    lostIn: (text) => {
      const lost = new Set<string>();
      const seen = new Set<string>();
      walk(text, '', (note) => {
        if (typeof note === 'string') lost.add(note);
        else if (!seen.has(note.name)) return Boolean(seen.add(note.name));
        return false;
      });
      return [...lost];
    },
  };
}

/** docs/a/b.md から見た docs/c.md */
const linkTo = (from: string, page: string): string => {
  const path = posix.relative(posix.dirname(from), page);
  return path.startsWith('.') ? path : `./${path}`;
};

/** 表の下に置く Markdown の箇条書き。`file` は訳のページでもよい */
export function noteLines(types: TypeNotes | undefined, file: string, table: string): string {
  const { code, source = file } = translationOf(file) ?? {};
  const line = (note: TypeNote): string => {
    if ('short' in note) return `- \`${note.name}\`: \`${note.short}\``;
    const title = types?.titleOf(code === undefined ? note.page : `${code}/${note.page}`);
    return `- \`${note.name}\`: [${title ?? ''}](${linkTo(source, note.page)})`;
  };
  return (types?.of(source, table) ?? []).map(line).join('\n');
}

/** docs/ の Markdown を全部、道の順に */
export async function readPages(folder: string): Promise<Map<string, string>> {
  const files = await Array.fromAsync(new Bun.Glob('**/*.md').scan(folder));
  return new Map(
    await Promise.all(
      files
        .toSorted()
        .map(async (file) => [file, await Bun.file(posix.join(folder, file)).text()] as const),
    ),
  );
}
