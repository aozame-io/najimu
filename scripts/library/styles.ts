/** The CSS of a package as the builds need it: each CSS Module with its fixed class names, and all of it in one text. */
import { basename, join } from 'node:path';

import { fixNames, layer, outputs } from './compile';
import type { Library } from './library';

const THEME = join(import.meta.dir, '../../packages/theme/src/tokens.css');

/** The folder with the source of a package. */
export const sourceOf = ({ dir, source = 'src' }: Library): string => join(dir, source);

/** In the same order on every machine: a disk lists its files in its own, and index.js follows it. */
export async function find(cwd: string, globs: readonly string[]): Promise<string[]> {
  const found = await Promise.all(
    globs.map((glob) => Array.fromAsync(new Bun.Glob(glob).scan({ cwd }))),
  );
  return found.flat().toSorted();
}

/** Each CSS Module, with the class names it has in the package. */
export async function pieces(library: Library): Promise<[name: string, css: string][]> {
  const from = sourceOf(library);
  const files = await find(from, library.styles ?? ['*.module.css']);
  const modules = await Promise.all(
    files.map(async (path): Promise<[string, string]> => {
      const file = basename(path, '.module.css');
      return [file, fixNames(file, await Bun.file(join(from, path)).text()).css];
    }),
  );
  return modules.toSorted(([a], [b]) => (a < b ? -1 : 1));
}

/** The CSS of a package in one text. */
export const themeCss = async (): Promise<string> => {
  const files = await outputs({ entrypoints: [THEME] });
  return layer([...files.values()].join('\n'));
};
export const ownCss = async (library: Library): Promise<string> => {
  const css = await pieces(library);
  return css.length === 0 ? '' : layer(css.map(([, text]) => text).join('\n'));
};
