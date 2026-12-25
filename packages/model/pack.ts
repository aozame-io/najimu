/**
 * Writes the viewer as the package for npm: `bun packages/model/pack.ts <folder>`. The scripts and
 * the stylesheet are those of build.ts, with type declarations for each framework. The shape is that
 * of `@najimu/ui` (../../scripts/library/manifest.ts says why each condition of `exports` is where it is).
 */
import { join } from 'node:path';

import { FRAMEWORKS, type Framework } from '../../scripts/library/compile';
import { needs, where } from '../../scripts/library/manifest';
import { writeTypes } from '../../scripts/library/types';
import { buildModel } from './build';
import own from './package.json' with { type: 'json' };

const HERE = import.meta.dir;

/** Which script runs where: as in `@najimu/ui`, so that both read the same provider. */
const entry = (framework: Framework): Record<string, string> => {
  const styled = `./${framework}/index.js`;
  const server = `./${framework}.server.js`;
  return {
    types: `./${framework}.d.ts`,
    ...where(framework, styled, server),
  };
};

const TEXTS = ['README.md', 'LICENSE'];

export async function packModel(outdir: string): Promise<void> {
  await buildModel(outdir);
  await writeTypes(HERE, outdir, { '': 'types.ts' });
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
    files: [
      ...FRAMEWORKS.flatMap((f) => [f, `${f}.server.js`, `${f}.d.ts`]),
      'styles',
      'styles.css',
      ...TEXTS,
    ],
    sideEffects: ['*.css'],
    exports: {
      ...Object.fromEntries(FRAMEWORKS.map((f) => [`./${f}`, entry(f)])),
      './styles.css': './styles.css',
      './package.json': './package.json',
    },
    // three.js reads and draws the models, and is the app's to install and to update. Its major version is
    // always 0: any release may change something, so it is wanted from the one that was tested
    publishConfig: { access: 'public' },
    ...needs(own, { three: `>=${own.devDependencies.three}` }),
  };
  await Promise.all(TEXTS.map((file) => Bun.write(join(outdir, file), Bun.file(join(HERE, file)))));
  const write = (file: string, value: object): Promise<number> =>
    Bun.write(join(outdir, file), `${JSON.stringify(value, null, 2)}\n`);
  await Promise.all([
    write('package.json', manifest),
    // As in @najimu/ui: Bun 1.5 keeps every stylesheet when `sideEffects` is a list, so each folder says it
    ...FRAMEWORKS.map((f) => write(`${f}/package.json`, { type: 'module', sideEffects: false })),
    write('styles/package.json', { sideEffects: true }),
  ]);
}

if (import.meta.main) {
  const outdir = process.argv[2];
  if (outdir === undefined) throw new Error('usage: bun packages/model/pack.ts <folder>');
  await packModel(outdir);
}
