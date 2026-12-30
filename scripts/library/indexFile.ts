/** Writes the index.js of the components of a framework. */
import { basename } from 'node:path';

const exportsOf = (js: string): string[] => new Bun.Transpiler({ loader: 'js' }).scan(js).exports;

/** The names of a source file that only passes them on: `export { Tree, type TreeProps } from './tree'`. */
function passedOn(source: string): { from: string; to: string; path: string }[] {
  const lines = source.matchAll(/^export \{(?<names>[^}]*)\} from '(?<path>[^']+)';$/gmu);
  return [...lines].flatMap(({ groups }) =>
    (groups?.['names'] ?? '')
      .split(',')
      .map((name) => name.trim().split(' as '))
      .map(([from = '', to = from]) => ({ from, to, path: groups?.['path'] ?? '' })),
  );
}

/**
 * The file an app imports, of the components that import their CSS: only `export … from`, for each
 * component from its own file. A bundler then need not look into the others, and in React each file is a
 * client component of its own instead of all of them together.
 *
 * `source` is what `name` was made from. It says where each name comes from: two files may have
 * something of the same name. `outside` gives the place of what is in none of the `files`.
 */
export function indexOf(
  files: ReadonlyMap<string, string>,
  source: string,
  name = 'index.js',
  outside: (path: string) => string | undefined = () => undefined,
): string {
  const left = new Set(exportsOf(files.get(name) ?? ''));
  // The types are left out here: they are in none of the scripts
  const given = passedOn(source).filter(({ to }) => left.delete(to));
  const lines = [...Map.groupBy(given, ({ path }) => path)].map(([path, names]) => {
    const file = `${basename(path)}.js`;
    const place = outside(path) ?? `./${file}`;
    if (place === `./${name}`) throw new Error(`${name} would take ${path} from itself`);
    if (place === `./${file}`) {
      const own = new Set(exportsOf(files.get(file) ?? ''));
      names.forEach(({ from }) => {
        if (!own.has(from)) left.add(from);
      });
    }
    const list = names.map(({ from, to }) => (from === to ? from : `${from} as ${to}`));
    return `export { ${list.toSorted().join(', ')} } from '${place}';`;
  });
  if (left.size > 0) throw new Error(`not in a file of its own: ${[...left].join(', ')}`);
  return `${lines.toSorted().join('\n')}\n`;
}
