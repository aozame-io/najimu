/** Builds a catalog and serves it, for the tests (`bun e2e/serve.ts <preact|react>`). Playwright starts and stops it. */
import { join, resolve } from 'node:path';

import { CATALOGS } from './catalogs';

const name = process.argv[2];
if (name !== 'preact' && name !== 'react') throw new Error('usage: serve.ts <preact|react>');
const { cwd, port } = CATALOGS[name];
const root = resolve(import.meta.dir, '..');
const out = join(root, 'e2e/.out', name);

const soroe = (...args: string[]): Bun.Subprocess =>
  Bun.spawn(['bunx', '--bun', 'soroe', ...args], {
    cwd: join(root, cwd),
    stdio: ['ignore', 'inherit', 'inherit'],
  });

if ((await soroe('build', '-o', out).exited) !== 0) throw new Error(`soroe build failed in ${cwd}`);
const preview = soroe('preview', '-o', out, '-p', String(port));
(['SIGINT', 'SIGTERM'] as const).forEach((signal) => {
  process.on(signal, () => preview.kill());
});
process.exitCode = await preview.exited;
