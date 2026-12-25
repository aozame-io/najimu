/**
 * Compiles the map for each framework, and their CSS once for all, in the same shape as `@najimu/ui`
 * (../../scripts/library/build.ts, which says why): `bun packages/maps/build.ts <folder>` writes
 *
 * - `preact/`, `react/`, `hono/`: a script for each source file, which imports its own CSS from `styles/`
 * - `preact.server.js`, `react.server.js`, `hono.server.js`: everything in one file, for what runs it
 *   without a bundler. In hono's, `MapStyles` draws the CSS
 * - `styles.css`: all the CSS in one file, to link by hand
 * - `light.js`, `detailed.js`, `japan.js`, `france.js`…: the outlines of the world, and of the parts of
 *   one country. They are the same for every framework, so there is one copy of each: the scripts above import
 *   `light.js`, and an app imports the others when it wants them
 *
 * The framework and `@najimu/ui` stay imports: the app brings them, and the map read the locale from
 * the same provider as the app's other components.
 */
import { basename, join } from 'node:path';

import type { BunPlugin } from 'bun';

import {
  EXTERNAL,
  fixNames,
  FRAMEWORKS,
  layer,
  outputs,
  siblings,
  TOKENS,
  type Framework,
} from '../../scripts/library/compile';
import { indexOf } from '../../scripts/library/indexFile';
import { COUNTRIES } from '../../scripts/maps/countryList';

/** How the CSS gets to the page: the map import theirs, `MapStyles` draws it all, or neither. */
type Styles = 'import' | 'component' | 'none';

const SRC = join(import.meta.dir, 'src');

/** The outlines by the name an app imports them by: the maps in each, the first with the name of its file. */
export const MAPS: Readonly<Record<string, readonly [string, ...string[]]>> = {
  light: ['light'],
  detailed: ['detailed'],
  japan: ['japan', 'japanWithNorthernTerritories'],
  ...Object.fromEntries(
    COUNTRIES.map(({ file, name, extra }) => [
      file,
      extra === undefined ? [name] : [name, extra.name],
    ]),
  ),
};
export const DATA = Object.keys(MAPS);

/**
 * `data` is where the outlines are, seen from the script that is written: beside it, or one folder up.
 */
const compiled = (styles: Styles, allCss: string, data: string): BunPlugin => ({
  name: 'compiled-maps',
  setup(build) {
    build.onResolve({ filter: /\/data\/light$/u }, () => ({
      path: `${data}/light.js`,
      external: true,
    }));
    build.onResolve({ filter: /^\.\.\/styles\/|^@najimu\/theme\//u }, ({ path }) => ({
      path,
      external: true,
    }));
    build.onLoad({ filter: /\.module\.css$/u }, async ({ path }) => {
      const file = basename(path, '.module.css');
      const { names } = fixNames(file, await Bun.file(path).text());
      return {
        contents: [
          ...(styles === 'import'
            ? [`import '${TOKENS}';`, `import '../styles/${file}.css';`]
            : []),
          `export default ${JSON.stringify(Object.fromEntries(names))};`,
        ].join('\n'),
        loader: 'js',
      };
    });
    build.onLoad({ filter: /\/mapStylesText\.ts$/u }, () => ({
      contents: `export const mapStylesText = ${JSON.stringify(styles === 'component' ? allCss : '')};`,
      loader: 'js',
    }));
  },
});

const find = (glob: string): Promise<string[]> =>
  Array.fromAsync(new Bun.Glob(glob).scan({ cwd: SRC }));

/** Each CSS Module, with the class names it has in the package. */
async function pieces(): Promise<[name: string, css: string][]> {
  const files = await find('*.module.css');
  const modules = await Promise.all(
    files.map(async (path): Promise<[string, string]> => {
      const file = basename(path, '.module.css');
      return [file, fixNames(file, await Bun.file(join(SRC, path)).text()).css];
    }),
  );
  return modules.toSorted(([a], [b]) => (a < b ? -1 : 1));
}

export async function buildMaps(outdir: string): Promise<void> {
  const write = (path: string, text: string): Promise<number> =>
    Bun.write(join(outdir, path), text);
  const [css, parts] = await Promise.all([pieces(), find('*.tsx')]);
  // What the index gives that is no component has a file of its own too
  const sources = [...parts, 'geo/codec.ts', 'geo/geoJson.ts', 'geo/northernTerritories.ts'];
  const index = await Bun.file(join(SRC, 'index.ts')).text();
  const allCss = layer(css.map(([, text]) => text).join('\n'));

  const compile = (
    framework: Framework,
    styles: Styles,
    ...files: string[]
  ): Promise<Map<string, string>> =>
    outputs({
      entrypoints: ['index.ts', ...files].map((file) => join(SRC, file)),
      external: EXTERNAL,
      conditions: [framework],
      plugins: [siblings(framework), compiled(styles, allCss, files.length > 0 ? '..' : '.')],
      splitting: files.length > 0,
      naming: '[name].[ext]',
    });
  // The map reads the provider and listens for the pointer and the keys: in a React framework with server components,
  // they are for the browser
  const components = new Set(parts.map((path) => `${basename(path, '.tsx')}.js`));
  const marked = (framework: Framework, name: string, js: string): string =>
    framework === 'react' && components.has(name) ? `'use client';\n${js}` : js;
  await Promise.all([
    write('styles.css', allCss),
    ...Object.entries(MAPS).map(([name, [source]]) =>
      outputs({ entrypoints: [join(SRC, 'data', `${source}.ts`)], naming: '[name].[ext]' }).then(
        (files) => write(`${name}.js`, files.get(`${source}.js`) ?? ''),
      ),
    ),
    ...css.map(([name, text]) => write(`styles/${name}.css`, layer(text))),
    ...FRAMEWORKS.flatMap((framework) => [
      compile(framework, framework === 'hono' ? 'component' : 'none').then((files) =>
        write(`${framework}.server.js`, files.get('index.js') ?? ''),
      ),
      compile(framework, 'import', ...sources).then((files) =>
        Promise.all(
          Array.from(new Map([...files, ['index.js', indexOf(files, index)]]), ([name, js]) =>
            write(`${framework}/${name}`, marked(framework, name, js)),
          ),
        ),
      ),
    ]),
  ]);
}

if (import.meta.main) {
  const outdir = process.argv[2];
  if (outdir === undefined) throw new Error('usage: bun packages/maps/build.ts <folder>');
  await buildMaps(outdir);
}
