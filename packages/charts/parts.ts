/** The CSS that one chart needs, for a page that takes its styles as text: a report in one HTML file. */
import { basename } from 'node:path';

const reader = new Bun.Transpiler({ loader: 'js' });

/** The scripts of a folder that a script loads, itself included, and the CSS they import. */
function loaded(
  files: ReadonlyMap<string, string>,
  name: string,
  seen = new Set<string>(),
): Set<string> {
  if (seen.has(name)) return seen;
  seen.add(name);
  const js = files.get(name);
  if (js === undefined) return seen;
  reader.scanImports(js).forEach(({ path }) => {
    if (path.startsWith('./') || path.endsWith('.css')) loaded(files, basename(path), seen);
  });
  return seen;
}

/**
 * Chart → the names of the CSS Modules it needs, also those of the parts it shares with other charts.
 * It is read from the scripts of the package, so that a new shared part cannot be forgotten here.
 * `index` is their index.js; what has no CSS, such as the words, is left out.
 */
export function partsOf(
  files: ReadonlyMap<string, string>,
  index: string,
  modules: readonly string[],
): Map<string, string[]> {
  const charts = [...new Set(reader.scanImports(index).map(({ path }) => basename(path)))];
  return new Map(
    charts
      .map((file): [string, string[]] => {
        const all = loaded(files, file);
        return [basename(file, '.js'), modules.filter((name) => all.has(`${name}.css`))];
      })
      .filter(([, needed]) => needed.length > 0),
  );
}
