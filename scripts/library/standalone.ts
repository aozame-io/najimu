/**
 * Writes a package that stands more or less alone as it goes to npm: a viewer, the charts, the maps. An app
 * takes one of these without the rest of Najimu, so its styles come with a component of its own
 * (`ChartStyles`) where the components of the other packages (build.ts) get theirs from `UiProvider`.
 *
 * - `preact/`, `react/`, `hono/`: a script for each source file, which imports its own CSS
 * - `preact.server.js`, `react.server.js`, `hono.server.js`: everything in one file, for what runs it
 *   without a bundler. In hono's, the component for the styles draws the CSS
 * - `styles.css`: all the CSS in one file, to link by hand
 *
 * The framework, the other packages of Najimu and what `external` names stay imports: the app brings them.
 * What only one of the packages has is in its own pack.ts.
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
} from './compile';
import { indexOf } from './indexFile';
import type { Library } from './library';
import { needs, where } from './manifest';
import { find, onlyOnce } from './styles';
import { writeTypes } from './types';

/** How the CSS gets to the page: components import theirs, one component draws it all, or neither. */
export type Styles = 'import' | 'component' | 'none';

/** What the scripts are made from, for what a package adds to them. */
export type Built = {
  /** The CSS Modules in the order of their names, with the class names they have in the package. */
  css: ReadonlyMap<string, string>;
  /** The scripts of one framework that import their CSS, before they are written, and their index.js. */
  scripts: () => Promise<{ files: ReadonlyMap<string, string>; index: string }>;
  write: (path: string, text: string) => Promise<number>;
};

export type Standalone = {
  /** The folder of the package. */
  dir: string;
  own: Library['own'];
  /** The script in `src/` for the text of the CSS, which is empty there, and the name it exports. */
  stylesText: string;
  /** Scripts beside the components that index.ts passes something on from. */
  sources?: readonly string[];
  /** Which scripts are for the browser in a React framework with server components: else all components. */
  clients?: readonly string[];
  /** Scripts for the browser that are no component. */
  moreClients?: readonly string[];
  /** Ways in beside index.ts: `rich` is `@najimu/<name>/<framework>/rich`, from `src/rich.ts`. */
  entries?: Readonly<Record<string, { types: string }>>;
  /** What stays an import beside the framework, and what of it the app has to have. */
  external?: readonly string[];
  peers?: Readonly<Record<string, string>>;
  /** For what this package loads in its own way. */
  plugin?: (styles: Styles) => BunPlugin;
  /** The folder of the CSS Modules in the package. */
  styles?: string;
  /** More files and folders at the top of the package, and more `exports`. */
  files?: readonly string[];
  exports?: Readonly<Record<string, unknown>>;
  /** Texts beside `README.md` and `LICENSE` that are written by `extra`. */
  notices?: readonly string[];
  /** Writes the rest. */
  extra?: (built: Built) => Promise<unknown>;
};

const TEXTS = ['README.md', 'LICENSE'];

const compiled = (
  { own, stylesText, styles: folder = 'styles' }: Standalone,
  styles: Styles,
  allCss: string,
): BunPlugin => ({
  name: `compiled-${own.name}`,
  setup(build) {
    build.onResolve(
      { filter: new RegExp(`^\\.\\./${folder}/|^@najimu/theme/`, 'u') },
      ({ path }) => ({
        path,
        external: true,
      }),
    );
    build.onLoad({ filter: /\.module\.css$/u }, async ({ path }) => {
      const file = basename(path, '.module.css');
      const { names } = fixNames(file, await readCss(path));
      return {
        contents: [
          ...(styles === 'import'
            ? [`import '${TOKENS}';`, `import '../${folder}/${file}.css';`]
            : []),
          `export default ${JSON.stringify(Object.fromEntries(names))};`,
        ].join('\n'),
        loader: 'js',
      };
    });
    build.onLoad({ filter: new RegExp(`/${stylesText}\\.ts$`, 'u') }, () => ({
      contents: `export const ${stylesText} = ${JSON.stringify(styles === 'component' ? allCss : '')};`,
      loader: 'js',
    }));
  },
});

/** Each CSS Module, with the class names it has in the package. */
async function modulesOf(src: string): Promise<Map<string, string>> {
  const files = await find(src, ['**/*.module.css']);
  const modules = await Promise.all(
    files.map(async (path): Promise<[string, string]> => {
      const file = basename(path, '.module.css');
      return [file, fixNames(file, await readCss(join(src, path))).css];
    }),
  );
  return new Map(modules.toSorted(([a], [b]) => (a < b ? -1 : 1)));
}

const scriptOf = (path: string): string => `${basename(path).replace(/\.tsx?$/u, '')}.js`;

async function writeScripts(standalone: Standalone, outdir: string): Promise<void> {
  const { dir, entries = {}, external = [], plugin, styles: folder = 'styles' } = standalone;
  const src = join(dir, 'src');
  const write = (path: string, text: string): Promise<number> =>
    Bun.write(join(outdir, path), text);
  const names = ['index', ...Object.keys(entries)];
  const [css, parts, indexes] = await Promise.all([
    modulesOf(src),
    find(src, ['**/*.tsx']),
    Promise.all(
      names.map(async (name) => [name, await Bun.file(join(src, `${name}.ts`)).text()] as const),
    ),
  ]);
  const sources = [...parts, ...(standalone.sources ?? [])];
  onlyOnce(sources);
  const clients = new Set([
    ...(standalone.clients ?? parts.map(scriptOf)),
    ...(standalone.moreClients ?? []),
  ]);
  const allCss = layer([...css.values()].join('\n'));

  const compile = (
    framework: Framework,
    styles: Styles,
    from: readonly string[],
    files: readonly string[] = [],
  ): Promise<Map<string, string>> =>
    outputs({
      entrypoints: [...from.map((name) => `${name}.ts`), ...files].map((file) => join(src, file)),
      external: [...EXTERNAL, ...external],
      conditions: [framework],
      plugins: [
        siblings(framework),
        ...(plugin === undefined ? [] : [plugin(styles)]),
        compiled(standalone, styles, allCss),
      ],
      splitting: files.length > 0,
      naming: '[name].[ext]',
    });
  const folderOf = async (framework: Framework): Promise<Map<string, string>> => {
    const files = await compile(framework, 'import', names, sources);
    return new Map([
      ...files,
      ...indexes.map(([name, source]): [string, string] => [
        `${name}.js`,
        indexOf(files, source, `${name}.js`),
      ]),
    ]);
  };
  await Promise.all([
    write('styles.css', allCss),
    ...Array.from(css, ([name, text]) => write(`${folder}/${name}.css`, layer(text))),
    standalone.extra?.({
      css,
      write,
      // Every framework loads the same CSS, so any will do
      scripts: async () => {
        const files = await folderOf('preact');
        return { files, index: files.get('index.js') ?? '' };
      },
    }),
    ...FRAMEWORKS.flatMap((framework) => [
      ...names.map(async (name) => {
        // The one component for the styles is in the index
        const styles = framework === 'hono' && name === 'index' ? 'component' : 'none';
        const files = await compile(framework, styles, [name]);
        const end = name === 'index' ? '' : `.${name}`;
        return write(`${framework}${end}.server.js`, files.get(`${name}.js`) ?? '');
      }),
      folderOf(framework).then((files) =>
        Promise.all(
          Array.from(files, ([name, js]) =>
            write(
              `${framework}/${name}`,
              framework === 'react' && clients.has(name) ? `'use client';\n${js}` : js,
            ),
          ),
        ),
      ),
    ]),
  ]);
}

export async function packStandalone(standalone: Standalone, outdir: string): Promise<void> {
  const { dir, own, entries = {}, styles: folder = 'styles' } = standalone;
  const { files = [], exports = {}, notices = [] } = standalone;
  const { name, version, description, keywords, license, homepage, bugs, repository } = own;
  const ways = [['index', ''], ...Object.keys(entries).map((each) => [each, `.${each}`])] as const;
  const manifest = {
    name,
    version,
    description,
    keywords,
    license,
    type: 'module',
    homepage,
    bugs,
    repository,
    files: [
      ...FRAMEWORKS.flatMap((f) => [
        f,
        ...ways.flatMap(([, end]) => [`${f}${end}.server.js`, `${f}${end}.d.ts`]),
      ]),
      ...files,
      folder,
      ...(folder === 'styles' ? [] : ['styles']),
      'styles.css',
      ...TEXTS,
      ...notices,
    ],
    sideEffects: ['*.css'],
    exports: {
      // A bundler gets the scripts that import their CSS, and what runs them without one the single file
      ...Object.fromEntries(
        FRAMEWORKS.flatMap((f) =>
          ways.map(([way, end]) => [
            way === 'index' ? `./${f}` : `./${f}/${way}`,
            {
              types: `./${f}${end}.d.ts`,
              ...where(f, `./${f}/${way}.js`, `./${f}${end}.server.js`),
            },
          ]),
        ),
      ),
      ...exports,
      './styles.css': './styles.css',
      './package.json': './package.json',
    },
    publishConfig: { access: 'public' },
    ...needs(own, standalone.peers),
  };
  await writeScripts(standalone, outdir);
  await writeTypes(dir, outdir, {
    '': 'types.ts',
    ...Object.fromEntries(Object.entries(entries).map(([each, { types }]) => [`.${each}`, types])),
  });
  const write = (file: string, value: object): Promise<number> =>
    Bun.write(join(outdir, file), `${JSON.stringify(value, null, 2)}\n`);
  await Promise.all([
    ...TEXTS.map((file) => Bun.write(join(outdir, file), Bun.file(join(dir, file)))),
    write('package.json', manifest),
    // Bun 1.5 keeps every stylesheet when `sideEffects` is a list, so each folder says it
    ...FRAMEWORKS.map((f) => write(`${f}/package.json`, { type: 'module', sideEffects: false })),
    ...[...new Set([folder, 'styles'])].map((each) =>
      write(`${each}/package.json`, { sideEffects: true }),
    ),
  ]);
}
