/**
 * Compiles the Markdown parts for each framework, and their CSS once for all, in the same shape as
 * `@najimu/ui` (../../scripts/library/build.ts, which says why): `bun packages/markdown/build.ts <folder>` writes
 *
 * - `preact/`, `react/`, `hono/`: a script for each source file, which imports its own CSS from `styles/`
 * - `preact.server.js`, `react.server.js`, `hono.server.js`: everything in one file, for what runs it
 *   without a bundler. In hono's, `MarkdownStyles` draws the CSS
 * - `marked.js`: the part of marked that reads Markdown, once for the three folders. The files for a
 *   server have it inside
 * - `rich.js` in each folder and `preact.rich.server.js`, …: the rich text editor, on its own path, so
 *   that the other parts do not bring its engine
 * - `prosemirror.js`: what the rich text editor uses of ProseMirror (src/pm.ts), once for the three folders
 * - `styles.css`: all the CSS in one file, to link by hand
 *
 * The framework stays an import: the app brings it.
 */
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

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

/** How the CSS gets to the page: the parts import theirs, `MarkdownStyles` draws it all, or neither. */
type Styles = 'import' | 'component' | 'none';

const SRC = join(import.meta.dir, 'src');
/** The files with state or events in them. */
const CLIENT = new Set(['markdownEditor.js', 'richTextEditor.js']);

/**
 * The editor keeps what is typed and listens to keys: in a React framework with server components it
 * is for the browser. `Markdown` alone stays a part a server can draw.
 */
const marked = (framework: Framework, name: string, js: string): string =>
  framework === 'react' && CLIENT.has(name) ? `'use client';\n${js}` : js;

const compiled = (styles: Styles, allCss: string): BunPlugin => ({
  name: 'compiled-markdown',
  setup(build) {
    // One copy of the reader for the three folders; a file for a server carries its own
    if (styles === 'import') {
      build.onResolve({ filter: /^marked$/u }, () => ({ path: '../marked.js', external: true }));
      build.onResolve({ filter: /^\.\/pm$/u }, () => ({
        path: '../prosemirror.js',
        external: true,
      }));
    }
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
    build.onLoad({ filter: /\/markdownStylesText\.ts$/u }, () => ({
      contents: `export const markdownStylesText = ${JSON.stringify(styles === 'component' ? allCss : '')};`,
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

/** The two ways in: all parts but the rich text editor, and that one. */
const ENTRIES = ['index', 'rich'] as const;

export async function buildMarkdown(outdir: string): Promise<void> {
  const write = (path: string, text: string): Promise<number> =>
    Bun.write(join(outdir, path), text);
  const [css, sources] = await Promise.all([pieces(), find('*.tsx')]);
  const indexes = await Promise.all(
    ENTRIES.map(async (name) => [name, await Bun.file(join(SRC, `${name}.ts`)).text()] as const),
  );
  const allCss = layer(css.map(([, text]) => text).join('\n'));

  const compile = (
    framework: Framework,
    styles: Styles,
    entries: readonly string[],
    ...files: string[]
  ): Promise<Map<string, string>> =>
    outputs({
      entrypoints: [...entries.map((name) => `${name}.ts`), ...files].map((file) =>
        join(SRC, file),
      ),
      external: EXTERNAL,
      conditions: [framework],
      plugins: [siblings(framework), compiled(styles, allCss)],
      splitting: files.length > 0,
      naming: '[name].[ext]',
    });
  const reader = await outputs({
    entrypoints: [fileURLToPath(import.meta.resolve('marked'))],
    minify: true,
    naming: 'marked.[ext]',
  });
  const engine = await outputs({
    entrypoints: [join(SRC, 'pm.ts')],
    minify: true,
    naming: 'prosemirror.[ext]',
  });
  await Promise.all([
    write('styles.css', allCss),
    // Only `Lexer` is used; marked is one file, so all of it comes
    write('marked.js', reader.get('marked.js') ?? ''),
    // Only what src/pm.ts names
    write('prosemirror.js', engine.get('prosemirror.js') ?? ''),
    ...css.map(([name, text]) => write(`styles/${name}.css`, layer(text))),
    ...FRAMEWORKS.flatMap((framework) => [
      compile(framework, framework === 'hono' ? 'component' : 'none', ['index']).then((files) =>
        write(`${framework}.server.js`, files.get('index.js') ?? ''),
      ),
      // The engine is inside: what runs this file has no bundler to bring it
      compile(framework, 'none', ['rich']).then((files) =>
        write(`${framework}.rich.server.js`, files.get('rich.js') ?? ''),
      ),
      compile(framework, 'import', ENTRIES, ...sources).then((files) =>
        Promise.all(
          Array.from(
            new Map([
              ...files,
              ...indexes.map(([name, source]): [string, string] => [
                `${name}.js`,
                indexOf(files, source, `${name}.js`),
              ]),
            ]),
            ([name, js]) => write(`${framework}/${name}`, marked(framework, name, js)),
          ),
        ),
      ),
    ]),
  ]);
}

if (import.meta.main) {
  const outdir = process.argv[2];
  if (outdir === undefined) throw new Error('usage: bun packages/markdown/build.ts <folder>');
  await buildMarkdown(outdir);
}
