/** Writes this package as it goes to npm: `bun packages/heic/pack.ts <folder>`. It has no framework and no CSS. */
import { join } from 'node:path';

import type { BunPlugin } from 'bun';

import { packTo } from '../../scripts/library/pack';
import { declarationsOf } from '../../scripts/library/types';
import own from './package.json' with { type: 'json' };

const HERE = import.meta.dir;
const TEXTS = ['README.md', 'LICENSE'];

/** Each is a file of its own: the bundler of the app takes the worker along by its address, and what decodes later. */
const FILES = ['index', 'toPicture', 'worker'];

const besideEachOther: BunPlugin = {
  name: 'beside-each-other',
  setup(build) {
    build.onResolve({ filter: /^\.\/toPicture$/u }, () => ({
      path: './toPicture.js',
      external: true,
    }));
    build.onLoad({ filter: /convert\.ts$/u }, async ({ path }) => {
      const text = await Bun.file(path).text();
      if (!text.includes("'./worker.ts'")) throw new Error(`${path} starts no worker`);
      return { contents: text.replace("'./worker.ts'", "'./worker.js'"), loader: 'ts' };
    });
  },
};

async function script(name: string): Promise<[file: string, text: string]> {
  const { outputs } = await Bun.build({
    entrypoints: [join(HERE, 'src', `${name}.ts`)],
    target: 'browser',
    packages: 'external',
    minify: { whitespace: true, syntax: true, identifiers: false },
    plugins: [besideEachOther],
  });
  const [output] = outputs;
  if (output === undefined || outputs.length > 1) throw new Error(`${name} is not one file`);
  return [`${name}.js`, await output.text()];
}

export async function packHeic(outdir: string): Promise<void> {
  const scripts = await Promise.all(FILES.map(script));
  const types = await declarationsOf('preact', [join(HERE, 'src/index.ts')]);
  const { name, version, description, keywords, license, homepage, bugs, repository } = own;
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
    files: [...scripts.map(([file]) => file), 'index.d.ts', 'types', ...TEXTS],
    sideEffects: ['./worker.js'],
    exports: {
      '.': { types: './index.d.ts', default: './index.js' },
      './package.json': './package.json',
    },
    publishConfig: { access: 'public' },
    dependencies: own.dependencies,
  };
  await Promise.all([
    ...scripts.map(([file, text]) => Bun.write(join(outdir, file), text)),
    ...[...types].map(([file, text]) => Bun.write(join(outdir, 'types', file), text)),
    Bun.write(join(outdir, 'index.d.ts'), "export * from './types/heic/src/index.js';\n"),
    ...TEXTS.map((file) => Bun.write(join(outdir, file), Bun.file(join(HERE, file)))),
    Bun.write(join(outdir, 'package.json'), `${JSON.stringify(manifest, null, 2)}\n`),
  ]);
}

if (import.meta.main) await packTo(packHeic);
