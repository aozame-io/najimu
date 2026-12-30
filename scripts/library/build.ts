/**
 * Compiles the components of a package for each framework, and their CSS once for all. It writes
 *
 * - `preact/`, `react/`, `hono/`: a script for each source file, which imports its own CSS from
 *   `styles/`. A bundler puts in the app the components it uses, and only their CSS
 * - What runs them without a bundler, such as Node.js, cannot import CSS. For React and hono/jsx it
 *   reads the same scripts: they import their CSS under a name (`#style/button.css`) that the
 *   `imports` beside them turns into something else there (pack.ts). React gets an empty script, and its
 *   CSS from the app's bundle for the browser. hono/jsx gets `styles/given.js`, which hands all the CSS
 *   of the package to the `UiProvider` of `@najimu/core`
 * - `preact.server.js`: all components in one file without CSS, also for a page that loads it from a
 *   CDN: a browser cannot read `imports`
 * - `styles.css`: all the CSS in one file, to link by hand
 * - `dom/` and `dom.server.js`: the same two for the parts that need no framework
 * - In core, `oldest/`: what stops an app with a framework that is too old (oldest.ts)
 * - A folder for data that a component loads when it shows, and a script for what needs no framework
 *
 * The framework and the other packages of Najimu stay imports. pack.ts says what of it an app gets.
 */
import { basename, dirname, join, normalize } from 'node:path';

import type { BunPlugin } from 'bun';

import { isClient } from './client';
import {
  EXTERNAL,
  fixNames,
  FRAMEWORKS,
  layer,
  outputs,
  siblings,
  TOKENS,
  type Framework,
} from './compile';
import { fold } from './fold';
import { indexOf } from './indexFile';
import { shortName, type Library } from './library';
import { checkOf, oldestFiles } from './oldest';
import { find, ownCss, pieces, scriptsOf, sourceOf, themeCss } from './styles';

/** How the CSS gets to the page: components import theirs, by a path or by a name, or they do not. */
type Styles = 'import' | 'named' | 'none';

/** The frameworks whose scripts are the same with and without a bundler, and the one with a single file too. */
export const NAMED = ['react', 'hono'] as const satisfies Framework[];
export const SINGLE = ['preact'] as const satisfies Framework[];
const named = (framework: Framework): boolean => NAMED.some((name) => name === framework);
/** What a script imports the tokens and its CSS as, where `imports` decides what that is. */
export const TOKEN_NAME = '#tokens';
export const styleName = (file: string): string => `#style/${file}`;
/** What these are for React where nothing can import CSS: an empty script beside the others. */
export const NO_STYLE = 'noStyle.js';
/** The single file of a package that has names for the other packages too. */
export const WHOLE = 'whole.js';
/** The folder of the parts that need no framework, and the end of `@najimu/<name>/dom`. */
export const DOM = 'dom';
/** What they are for hono/jsx there. */
export const GIVEN_STYLES = 'styles/given.js';

const compiled = (library: Library, styles: Styles): BunPlugin => ({
  name: 'compiled-library',
  setup(build) {
    build.onResolve({ filter: /^\.\.\/styles\/|^#style\/|^#tokens$/u }, ({ path }) => ({
      path,
      external: true,
    }));
    build.onResolve({ filter: /^@najimu\/theme\//u }, ({ path }) => ({ path, external: true }));
    const up = styles === 'none' ? '.' : '..';
    // The data is one copy for all frameworks, loaded when something first shows
    const data = Object.entries(library.data ?? {});
    // What is made without a framework is one copy too. The single file has them in itself, like the rest
    const plain = styles === 'none' ? [] : Object.entries(library.plain ?? {});
    const from = sourceOf(library);
    build.onResolve({ filter: /^\.{1,2}\//u }, ({ path, importer }) => {
      const file = join(dirname(importer), path);
      const [, folder] = data.find(([dir]) => dirname(file) === join(from, dir)) ?? [];
      if (folder !== undefined)
        return { path: `${up}/${folder}/${basename(file)}.js`, external: true };
      const [name] = plain.find(([, entry]) => `${file}.ts` === join(from, entry)) ?? [];
      return name === undefined ? undefined : { path: `${up}/${name}.js`, external: true };
    });
    build.onLoad({ filter: /\.module\.css$/u }, async ({ path }) => {
      const file = basename(path, '.module.css');
      const { names } = fixNames(file, await Bun.file(path).text());
      const css = {
        import: [TOKENS, `../styles/${file}.css`],
        named: [TOKEN_NAME, styleName(`${file}.css`)],
        none: [],
      }[styles];
      return {
        contents: [
          ...css.map((each) => `import '${each}';`),
          `export default ${JSON.stringify(Object.fromEntries(names))};`,
        ].join('\n'),
        loader: 'js',
      };
    });
  },
});

/** A script without a framework, with all it needs in it. */
async function single(entry: string): Promise<string> {
  const files = await outputs({ entrypoints: [entry] });
  return files.get(basename(entry).replace(/\.ts$/u, '.js')) ?? '';
}

/**
 * Data as scripts that the components import when they need it. What imports nothing goes out as it
 * is: a build would write each emoji as escapes.
 */
async function dataFiles(library: Library): Promise<[name: string, text: string][]> {
  const from = sourceOf(library);
  const folders = await Promise.all(
    Object.entries(library.data ?? {}).map(async ([dir, to]) => {
      const files = await find(join(from, dir), ['*.{ts,txt}']);
      return Promise.all(
        files.map(async (file): Promise<[string, string]> => {
          const path = join(from, dir, file);
          const text = await Bun.file(path).text();
          return [
            join(to, file.replace(/\.ts$/u, '.js')),
            /^(?:import|export .* from) /mu.test(text) ? await single(path) : text,
          ];
        }),
      );
    }),
  );
  return folders.flat();
}

/** What the server of hono/jsx loads instead of CSS. The CSS of core, with the tokens, comes first. */
const given = (library: Library, css: string): string => {
  const isCore = shortName(library) === 'core';
  return [
    ...(isCore ? [] : ["import '@najimu/core/styles/given.js';"]),
    `import { giveStyles } from '${isCore ? '../hono/internal.js' : '@najimu/core/hono/internal'}';`,
    ...(css === '' ? [] : [`giveStyles('${shortName(library)}', ${JSON.stringify(css)});`]),
    '',
  ].join('\n');
};

export async function buildLibrary(library: Library, outdir: string): Promise<void> {
  const from = sourceOf(library);
  const write = (path: string, text: string): Promise<number> =>
    Bun.write(join(outdir, path), text);
  /** `internal.ts` is in the same single file, else it would have contexts of its own. */
  const entries = ['index', ...(library.hasInternal === true ? ['internal'] : [])];
  const [css, found, data, theme, plain, alone, linked] = await Promise.all([
    pieces(library),
    scriptsOf(library),
    dataFiles(library),
    themeCss(),
    Promise.all(
      Object.entries(library.plain ?? {}).map(async ([name, entry]) => ({
        file: `${name}.js`,
        js: await single(join(from, entry)),
      })),
    ),
    Promise.all(
      Object.entries(library.alone ?? {}).map(async ([name, entry]) => ({
        file: `${name}.js`,
        js: await single(join(from, entry)),
      })),
    ),
    Promise.all((library.linked ?? []).map(ownCss)),
  ]);
  const isCore = shortName(library) === 'core';
  const own = await ownCss(library);
  const texts = new Map(
    await Promise.all(
      found
        // The JSX runtime of each framework goes into the files that use it
        .filter((path) => !/^(?:index|internal|runtime\.\w+)\.ts$/u.test(path))
        .map(async (path) => [path, await Bun.file(join(from, path)).text()] as const),
    ),
  );
  const sources = [...texts.keys()];
  const clients = new Set(
    [...texts]
      .filter(([path, text]) => isClient(path, text))
      .map(([path]) => basename(path).replace(/\.tsx?$/u, '.js')),
  );
  const indexSources = await Promise.all(
    entries.map((name) => Bun.file(join(from, `${name}.ts`)).text()),
  );

  const compile = (
    framework: Framework,
    styles: Styles,
    entrypoints: readonly string[],
    files?: Record<string, string>,
  ): Promise<Map<string, string>> =>
    outputs({
      entrypoints: entrypoints.map((file) => join(from, file)),
      ...(files === undefined ? {} : { files }),
      external: EXTERNAL,
      conditions: [framework],
      plugins: [siblings(framework), compiled(library, styles)],
      splitting: styles !== 'none',
      naming: '[name].[ext]',
    });
  /** Where an index finds what is in no file of its folder: in another package, or in a script for all. */
  const outside =
    (framework: Framework) =>
    (path: string): string | undefined => {
      if (path.startsWith('#'))
        return path.replace(/^#(?<name>\w+)/u, `@najimu/$<name>/${framework}`);
      const plainName = Object.entries(library.plain ?? {}).find(
        ([, entry]) => entry === `${normalize(path)}.ts`,
      )?.[0];
      return plainName === undefined ? undefined : `../${plainName}.js`;
    };
  const singleFile = async (framework: Framework): Promise<number> => {
    const all = entries.map((name) => `export * from './${name}';`).join('\n');
    const files = await compile(framework, 'none', ['all.ts'], { [join(from, 'all.ts')]: all });
    const js = files.get('all.js') ?? '';
    if (entries.length === 1) return write(`${framework}.server.js`, js);
    // The names for the other packages are in the one file, and an app does not get them from its entry
    // In core also the check of the framework: a page that takes this from a CDN names each file it loads
    await write(`${framework}.${WHOLE}`, isCore ? checkOf(framework) + js : js);
    const index = await compile(framework, 'none', ['index.ts']);
    const names = new Bun.Transpiler({ loader: 'js' })
      .scan(index.get('index.js') ?? '')
      .exports.toSorted();
    return write(
      `${framework}.server.js`,
      `export { ${names.join(', ')} } from './${framework}.${WHOLE}';\n`,
    );
  };
  const folder = async (framework: Framework): Promise<unknown> => {
    const files = await compile(framework, named(framework) ? 'named' : 'import', [
      ...entries.map((name) => `${name}.ts`),
      ...sources,
    ]);
    const indexes = entries.map((name, i): [string, string] => [
      `${name}.js`,
      indexOf(files, indexSources[i] ?? '', `${name}.js`, outside(framework)),
    ]);
    // Each source file is an entry of the build, so that its code lands in a file of its own. One that
    // no index names is loaded only by the others, if at all.
    const shown = [...files.keys()].filter((name) =>
      indexes.some(([, index]) => index.includes(`'./${name}'`)),
    );
    const scripts = fold(files, shown, (name) => framework === 'react' && clients.has(name));
    return Promise.all(
      [...scripts, ...indexes].map(([name, js]) =>
        write(
          `${framework}/${name}`,
          framework === 'react' && clients.has(name) ? `'use client';\n${js}` : js,
        ),
      ),
    );
  };
  const domParts = async ([index, ...globs]: readonly [string, ...string[]]): Promise<unknown> => {
    // Nothing of a framework is in them, so any will do for the build
    const [any] = SINGLE;
    const parts = await find(from, globs);
    const [files, whole, text] = await Promise.all([
      compile(any, 'import', [...new Set([index, ...parts])]),
      compile(any, 'none', [index]),
      Bun.file(join(from, index)).text(),
    ]);
    const names = indexOf(files, text);
    const shown = [...files.keys()].filter((name) => names.includes(`'./${name}'`));
    return Promise.all([
      ...[...fold(files, shown, () => false), ['index.js', names] as const].map(([name, js]) =>
        write(`${DOM}/${name}`, js),
      ),
      write(`${DOM}.server.js`, whole.get('index.js') ?? ''),
    ]);
  };
  await Promise.all([
    ...(library.dom === undefined ? [] : [domParts(library.dom)]),
    write('styles.css', [...(isCore || linked.length > 0 ? [theme] : []), ...linked, own].join('')),
    ...[...data, ...[...plain, ...alone].map(({ file, js }) => [file, js] as const)].map(
      ([name, text]) => write(name, text),
    ),
    ...css.map(([name, text]) => write(`styles/${name}.css`, layer(text))),
    write(GIVEN_STYLES, given(library, isCore ? theme + own : own)),
    write(`react/${NO_STYLE}`, 'export {};\n'),
    ...(isCore ? oldestFiles().map(([name, js]) => write(name, js)) : []),
    ...SINGLE.map(singleFile),
    ...FRAMEWORKS.map(folder),
  ]);
}
