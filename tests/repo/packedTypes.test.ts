/**
 * The types of all packages in an app that has only what npm installs with them, and the framework.
 * A declaration that takes a type from a package of our own work (`@types/three`, `highlight.js`) is an
 * error there, which `skipLibCheck` would hide.
 */
import { afterAll, beforeAll, expect, test } from 'bun:test';
import { mkdir, mkdtemp, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { install, PACK_TIME } from '../support/packed';

const ROOT = join(import.meta.dir, '../..');
const FRAMEWORK = ['react', '@types/react', 'csstype', 'preact', 'hono'];

let app: string;
let names: string[];
beforeAll(async () => {
  app = await mkdtemp(join(tmpdir(), 'najimu-types-'));
  const modules = join(app, 'node_modules');
  await mkdir(join(modules, '@types'), { recursive: true });
  const packs = await Array.fromAsync(new Bun.Glob('*/pack.ts').scan(join(ROOT, 'packages')));
  names = packs.map(dirname).toSorted();
  await install(modules, ...names);
  await Promise.all(
    FRAMEWORK.map((name) =>
      symlink(
        dirname(Bun.resolveSync(`${name}/package.json`, join(ROOT, 'packages/ui'))),
        join(modules, name),
      ),
    ),
  );
}, PACK_TIME);
afterAll(() => rm(app, { recursive: true, force: true }));

test('the types ask for no package that npm does not bring', async () => {
  const entries = await Promise.all(
    names.map(async (name) => {
      const own = (await Bun.file(
        join(app, 'node_modules/@najimu', name, 'package.json'),
      ).json()) as { exports: Record<string, string | { types?: string }> };
      return Object.entries(own.exports).flatMap(([path, to]) =>
        typeof to === 'object' && to.types !== undefined ? [`@najimu/${name}${path.slice(1)}`] : [],
      );
    }),
  );
  const all = entries.flat();
  expect(all.length).toBeGreaterThan(names.length * 2);
  await Bun.write(
    join(app, 'all.ts'),
    all.map((path, i) => `export type * as m${String(i)} from '${path}';\n`).join(''),
  );
  await Bun.write(
    join(app, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: {
        module: 'esnext',
        moduleResolution: 'bundler',
        target: 'esnext',
        lib: ['esnext', 'dom', 'dom.iterable'],
        strict: true,
        exactOptionalPropertyTypes: true,
        skipLibCheck: false,
        noEmit: true,
        types: [],
      },
      files: ['all.ts'],
    }),
  );
  const { stdout, stderr, exitCode } = await Bun.$`bun check --no-script -p .`
    .cwd(app)
    .nothrow()
    .quiet();
  expect(exitCode === 0 ? '' : stdout.toString() + stderr.toString()).toBe('');
}, 60_000);
