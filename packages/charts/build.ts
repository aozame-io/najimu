/**
 * Compiles the charts for each framework, and their CSS once for all:
 * `bun packages/charts/build.ts <folder>` writes
 *
 * - `preact/`, `react/`, `hono/`: a script for each source file, which imports its own CSS from `pieces/`
 * - `preact.server.js`, `react.server.js`, `hono.server.js`: everything in one file, for what runs it
 *   without a bundler. In hono's, `ChartStyles` draws the CSS
 * - `styles.css`: all the CSS in one file, to link by hand
 * - `styles/`: the same for one chart, `barChart.css` for `BarChart`, with what it shares with others in it
 *
 * The framework and `@najimu/ui` stay imports: the app brings them, and the charts read the locale from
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
  readCss,
  siblings,
  TOKENS,
  type Framework,
} from '../../scripts/library/compile';
import { indexOf } from '../../scripts/library/indexFile';
import { partsOf } from './parts';

/** How the CSS gets to the page: the charts import theirs, `ChartStyles` draws it all, or neither. */
type Styles = 'import' | 'component' | 'none';

const SRC = join(import.meta.dir, 'src');

const compiled = (styles: Styles, allCss: string): BunPlugin => ({
  name: 'compiled-charts',
  setup(build) {
    build.onResolve({ filter: /^\.\.\/pieces\/|^@najimu\/theme\//u }, ({ path }) => ({
      path,
      external: true,
    }));
    build.onLoad({ filter: /\.module\.css$/u }, async ({ path }) => {
      const file = basename(path, '.module.css');
      const { names } = fixNames(file, await readCss(path));
      return {
        contents: [
          ...(styles === 'import'
            ? [`import '${TOKENS}';`, `import '../pieces/${file}.css';`]
            : []),
          `export default ${JSON.stringify(Object.fromEntries(names))};`,
        ].join('\n'),
        loader: 'js',
      };
    });
    build.onLoad({ filter: /\/chartStylesText\.ts$/u }, () => ({
      contents: `export const chartStylesText = ${JSON.stringify(styles === 'component' ? allCss : '')};`,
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
      return [file, fixNames(file, await readCss(join(SRC, path))).css];
    }),
  );
  return modules.toSorted(([a], [b]) => (a < b ? -1 : 1));
}

export async function buildCharts(outdir: string): Promise<void> {
  const write = (path: string, text: string): Promise<number> =>
    Bun.write(join(outdir, path), text);
  const [css, sources] = await Promise.all([pieces(), find('{*.tsx,words.ts}')]);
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
      plugins: [siblings(framework), compiled(styles, allCss)],
      splitting: files.length > 0,
      naming: '[name].[ext]',
    });
  // The charts read the provider and listen for Escape: in a React framework with server components,
  // they are for the browser. So are the words, which have functions in them
  const components = new Set(sources.map((path) => `${path.replace(/\.tsx?$/u, '')}.js`));
  const marked = (framework: Framework, name: string, js: string): string =>
    framework === 'react' && components.has(name) ? `'use client';\n${js}` : js;
  const texts = new Map(css);
  /** Every framework loads the same CSS, so the scripts of one say what a chart needs. */
  const writeParts = async (): Promise<unknown> => {
    const files = await compile('preact', 'import', ...sources);
    const parts = partsOf(files, indexOf(files, index), [...texts.keys()]);
    return Promise.all(
      Array.from(parts, ([chart, needed]) =>
        write(`styles/${chart}.css`, layer(needed.map((name) => texts.get(name) ?? '').join('\n'))),
      ),
    );
  };
  await Promise.all([
    writeParts(),
    write('styles.css', allCss),
    ...css.map(([name, text]) => write(`pieces/${name}.css`, layer(text))),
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
  if (outdir === undefined) throw new Error('usage: bun packages/charts/build.ts <folder>');
  await buildCharts(outdir);
}
