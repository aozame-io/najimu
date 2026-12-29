/**
 * Writes this package as it goes to npm: `bun packages/docs/pack.ts <folder>`. It runs on Bun: `index.js` and `cli.js`
 * build a site, and `view.js` is what they bundle for the browser with the files of the project.
 */
import { basename, join } from 'node:path';

import type { BunPlugin } from 'bun';

import { fixNames, layer } from '../../scripts/library/compile';
import { since } from '../../scripts/library/manifest';
import { packTo } from '../../scripts/library/pack';
import { declarationsOf } from '../../scripts/library/types';
import own from './package.json' with { type: 'json' };

const HERE = import.meta.dir;
const TEXTS = ['README.md', 'LICENSE'];
const RUNTIME = 'onnxruntime-web';
const MARKDOWN = join(HERE, '../markdown/src/markdown.module.css');
/** The CSS of the pages, in the order of ./src/view/client.tsx. */
const STYLES = ['frame', 'guide'];

/** The scripts have only the names of the classes. `view.js` imports the CSS itself, from `styles/`. */
const withoutCss: BunPlugin = {
  name: 'without-css',
  setup(build) {
    build.onResolve({ filter: /^@najimu\/theme\/styles\.css$/u }, () => ({
      path: 'none',
      namespace: 'no-css',
    }));
    build.onLoad({ filter: /.*/u, namespace: 'no-css' }, () => ({ contents: '', loader: 'js' }));
    build.onLoad({ filter: /\.css$/u }, async ({ path }) => {
      if (path !== MARKDOWN) return { contents: '', loader: 'js' };
      const { names } = fixNames('markdown', await Bun.file(path).text());
      return {
        contents: `export default ${JSON.stringify(Object.fromEntries(names))};`,
        loader: 'js',
      };
    });
  },
};

type Bundle = { target: 'browser' | 'bun'; files: readonly string[]; as?: string };

async function bundle({ target, files, as = '[name].js' }: Bundle): Promise<[string, string][]> {
  const { outputs } = await Bun.build({
    entrypoints: files.map((file) => join(HERE, 'src', file)),
    target,
    packages: 'external',
    splitting: true,
    naming: { entry: as, chunk: `${target}-[hash].js` },
    define: { 'process.env.NODE_ENV': '"production"' },
    minify: { whitespace: true, syntax: true, identifiers: false },
    plugins: [withoutCss],
  });
  return Promise.all(
    outputs.map(async (output): Promise<[string, string]> => [
      basename(output.path),
      await output.text(),
    ]),
  );
}

export async function packDocs(outdir: string): Promise<void> {
  const { name, version, description, keywords, license, homepage, bugs, repository } = own;
  const [server, view, meaning, types, markdown] = await Promise.all([
    bundle({ target: 'bun', files: ['index.ts', 'cli.ts', 'meaning/embed.ts'] }),
    bundle({ target: 'browser', files: ['view/client.tsx'], as: 'view.js' }),
    bundle({ target: 'browser', files: ['meaning/worker.ts'], as: 'meaning.js' }),
    declarationsOf('preact', [join(HERE, 'src/index.ts')]),
    Bun.file(MARKDOWN).text(),
  ]);
  const imports = [
    '@najimu/theme/styles.css',
    './styles/markdown.css',
    ...STYLES.map((file) => `./styles/${file}.css`),
  ];
  const scripts = new Map([...server, ...view, ...meaning]);
  scripts.set(
    'view.js',
    `${imports.map((file) => `import '${file}';`).join('\n')}\n${scripts.get('view.js') ?? ''}`,
  );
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
    bin: { 'najimu-docs': './cli.js' },
    files: [...scripts.keys(), 'index.d.ts', 'styles', 'types', ...TEXTS],
    exports: {
      '.': { types: './index.d.ts', default: './index.js' },
      // For the script that a build writes, which imports it by this name
      './view': './view.js',
      // The workers of the search by meaning, in the build and in the browser
      './embed': './embed.js',
      './meaning': './meaning.js',
      './package.json': './package.json',
    },
    engines: { bun: '>=1.5.0' },
    publishConfig: { access: 'public' },
    dependencies: Object.fromEntries(
      Object.entries(own.dependencies).map(([each, given]) => [
        each,
        each.startsWith('@najimu/') ? version : given,
      ]),
    ),
    peerDependencies: {
      preact: since(own.devDependencies.preact),
      [RUNTIME]: `>=${own.devDependencies[RUNTIME]}`,
    },
    // Only for `search.meaning`
    peerDependenciesMeta: { [RUNTIME]: { optional: true } },
  };
  await Promise.all([
    ...[...scripts].map(([file, text]) => Bun.write(join(outdir, file), text)),
    ...[...types].map(([file, text]) => Bun.write(join(outdir, 'types', file), text)),
    Bun.write(join(outdir, 'index.d.ts'), "export * from './types/docs/src/index.js';\n"),
    Bun.write(
      join(outdir, 'styles/markdown.css'),
      layer(fixNames('markdown', markdown).css.replaceAll(/\n{3,}/gu, '\n\n')),
    ),
    ...STYLES.map((file) =>
      Bun.write(join(outdir, `styles/${file}.css`), Bun.file(join(HERE, `src/view/${file}.css`))),
    ),
    ...TEXTS.map((file) => Bun.write(join(outdir, file), Bun.file(join(HERE, file)))),
    Bun.write(join(outdir, 'package.json'), `${JSON.stringify(manifest, null, 2)}\n`),
  ]);
}

if (import.meta.main) await packTo(packDocs);
