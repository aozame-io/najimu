/**
 * Writes the charts as the package for npm: `bun packages/charts/pack.ts <folder>`. The scripts and
 * the stylesheet are those of build.ts, with type declarations for each framework.
 */
import { join } from 'node:path';

import { FRAMEWORKS, type Framework } from '../../scripts/library/compile';
import { needs, where } from '../../scripts/library/manifest';
import { writeTypes } from '../../scripts/library/types';
import { buildCharts } from './build';
import own from './package.json' with { type: 'json' };

const HERE = import.meta.dir;

/**
 * Which script runs where: a bundler gets the scripts that import their CSS, and what runs them without
 * one (Node.js, Bun, a worker) gets the single file without. The order is that of the conditions: a
 * bundler also says `node` or `worker`, so `module` comes before them. hono/jsx is drawn on a server
 * even when a bundler built it, so there it comes after.
 */
const entry = (framework: Framework): Record<string, string> => {
  const styled = `./${framework}/index.js`;
  const server = `./${framework}.server.js`;
  return {
    types: `./${framework}.d.ts`,
    ...where(framework, styled, server),
  };
};

const TEXTS = ['README.md', 'LICENSE'];

export async function packCharts(outdir: string): Promise<void> {
  await buildCharts(outdir);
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
      'pieces',
      'styles',
      'styles.css',
      ...TEXTS,
    ],
    sideEffects: ['*.css'],
    exports: {
      ...Object.fromEntries(FRAMEWORKS.map((f) => [`./${f}`, entry(f)])),
      './styles/*': './styles/*',
      './styles.css': './styles.css',
      './package.json': './package.json',
    },
    publishConfig: { access: 'public' },
    ...needs(own),
  };
  await Promise.all(TEXTS.map((file) => Bun.write(join(outdir, file), Bun.file(join(HERE, file)))));
  const write = (file: string, value: object): Promise<number> =>
    Bun.write(join(outdir, file), `${JSON.stringify(value, null, 2)}\n`);
  await Promise.all([
    write('package.json', manifest),
    // Bun 1.5 keeps every stylesheet when `sideEffects` is a list, so each folder says it
    ...FRAMEWORKS.map((f) => write(`${f}/package.json`, { type: 'module', sideEffects: false })),
    write('pieces/package.json', { sideEffects: true }),
    write('styles/package.json', { sideEffects: true }),
  ]);
}

if (import.meta.main) {
  const outdir = process.argv[2];
  if (outdir === undefined) throw new Error('usage: bun packages/charts/pack.ts <folder>');
  await packCharts(outdir);
}
