/**
 * Draws every story with React and with hono/jsx, and runs its play function in Chrome (`mise run
 * test:stories:react`, `test:stories:hono`). The components are the ones that go to npm, installed as
 * in an app: `soroe test` in this folder does the same with Preact and the source.
 */
import { rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';

import { install } from '../../tests/support/packed';

const ROOT = resolve(import.meta.dir, '../..');
const framework = process.argv[2];
if (framework !== 'react' && framework !== 'hono') throw new Error('usage: packed.ts <react|hono>');

const names = await Array.fromAsync(new Bun.Glob('*/pack.ts').scan(join(ROOT, 'packages')));
// Below the `node_modules` with React and hono, so that the stories and the components share one
const app = join(ROOT, `node_modules/.cache/najimu-stories-${framework}`);
const modules = join(app, 'node_modules');
await rm(app, { recursive: true, force: true });
await install(modules, ...names.map((name) => name.replace('/pack.ts', '')));

const testing = Bun.spawn(
  [
    process.execPath,
    join(ROOT, 'node_modules/@soroe/soroe/bin/cli.js'),
    'test',
    ...process.argv.slice(3),
  ],
  {
    cwd: join(import.meta.dir, framework),
    env: { ...process.env, NAJIMU_PACKED: modules },
    stdio: ['ignore', 'inherit', 'inherit'],
  },
);
process.exitCode = await testing.exited;
