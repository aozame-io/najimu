/**
 * What an app gets from a script that it uses nothing of, when its bundler takes the whole script: the
 * single files for servers and pages without a bundler, and those without a framework. It should be
 * nothing. A `new` or a `{ ...a }` that is worked out while the script loads stays in the app.
 */
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { markPure } from '../../scripts/library/pure';
import { install, PACK_TIME } from '../support/packed';

const PACKAGES =
  'barcode cards charts chat code core dashboard devtools files heic icons maps markdown media model office organization pdf street-map ui'.split(
    ' ',
  );
/**
 * They hold a library of others, or load a part of themselves later, which a single file cannot. The worker
 * is no part of the app's script: the browser runs it by its address.
 */
const HEAVY = /^(?:code|markdown|model)\/|^heic\/worker\.js$|\/(?:marked|prosemirror)\.js$/u;

let app: string;
beforeAll(async () => {
  app = await mkdtemp(join(tmpdir(), 'najimu-left-'));
  await install(join(app, 'node_modules'), ...PACKAGES);
}, PACK_TIME);
afterAll(() => rm(app, { recursive: true, force: true }));

/** What an app keeps of a script that it only names, without what the script imports. */
async function leftOf(file: string): Promise<string> {
  // Out of its package, which says that nothing in it matters by itself: with that all of it would go
  const [alone, entry] = [join(app, 'alone', file), join(app, 'alone', `${file}.app.js`)];
  await Bun.write(alone, Bun.file(join(app, 'node_modules/@najimu', file)));
  await Bun.write(entry, `import ${JSON.stringify(alone)};\n`);
  const { outputs } = await Bun.build({
    entrypoints: [entry],
    minify: true,
    target: 'browser',
    plugins: [
      {
        name: 'only-this',
        setup(build) {
          build.onResolve({ filter: /./u }, ({ path }) =>
            path === entry || path === alone ? undefined : { path, external: true },
          );
        },
      },
    ],
  });
  const js = (await outputs[0]?.text()) ?? '';
  return js.replaceAll(/import\s*(?:[^'"]*?from)?\s*["'][^"']*["'];?/gu, '').trim();
}

test('no single file keeps anything in an app that uses nothing of it', async () => {
  const files = await Array.fromAsync(
    new Bun.Glob('*/*.js').scan({ cwd: join(app, 'node_modules/@najimu') }),
  );
  const checked = files.filter((file) => !HEAVY.test(file)).toSorted();
  expect(checked).toContain('ui/preact.whole.js');
  expect(checked).toContain('devtools/page.js');
  const left = await Promise.all(checked.map(async (file) => [file, await leftOf(file)] as const));
  // Except what stops an app with a Preact that is too old (scripts/library/oldest.ts)
  expect(left.filter(([, js]) => js !== '')).toEqual([
    ['core/preact.whole.js', expect.stringMatching(/^if\([^;]*\bthrow Error\([^;]*\);$/u)],
  ]);
}, 60_000);

test('one name of a script does not bring what the others need', async () => {
  const use = async (from: string, name: string): Promise<string> => {
    const entry = join(app, `${name}.ts`);
    await Bun.write(entry, `import { ${name} } from '@najimu/${from}';\nconsole.log(${name});\n`);
    const { outputs } = await Bun.build({
      entrypoints: [entry],
      external: ['preact', 'preact/*'],
      minify: true,
      target: 'bun',
    });
    return (await outputs[0]?.text()) ?? '';
  };
  const pixel = await use('devtools/page', 'pickPixel');
  expect(pixel).toContain('EyeDropper');
  expect(pixel).not.toContain(':host');
  // On a server Preact has all components in one file
  expect(await use('ui/preact', 'Kbd')).not.toMatch(/Segmenter|previousMonth|cannot be rolled/u);
});

describe('a value at the top of a script', () => {
  /** What an app keeps of the script when it uses nothing of it. */
  const kept = async (js: string): Promise<string> => {
    await Bun.write(join(app, 'made.js'), await markPure(js));
    await Bun.write(join(app, 'made.app.js'), `import './made.js';\n`);
    const entrypoints = [join(app, 'made.app.js')];
    const { outputs } = await Bun.build({ entrypoints, minify: true });
    return ((await outputs[0]?.text()) ?? '').trim();
  };
  test.each([
    'const a = { ...b }, b = { c: 1 }; export { a };',
    'const a = new Map([[1, 2]]); export const has = (k) => a.has(k);',
    'export const a = [1, 2].map((n) => n * 2);',
    'const W = 2, a = `$'.concat('{W}px`, b = W * 3; export { a, b };'),
    'const lib = { x: { y: 1 } }; export const a = lib.x.y;',
  ])('goes: %s', async (js) => {
    expect(await kept(js)).toBe('');
  });
  test('is the same as before for an app that uses it', async () => {
    const js = 'const b = { c: 1 }; export const a = { ...b, d: [b.c + 1] };';
    await Bun.write(join(app, 'same.js'), await markPure(js));
    const { a } = (await import(join(app, 'same.js'))) as { a: unknown };
    expect(a).toEqual({ c: 1, d: [2] });
  });
  test('stays where it is there for what it does, and what needs no help is left alone', async () => {
    expect(await kept('const done = globalThis.start(1);')).toContain('start');
    expect(await kept('globalThis.start(1);')).toContain('start');
    const fine = 'const a = 1, f = () => g(), o = { a, f, l: [1] }; export { o };';
    expect(await markPure(fine)).toBe(fine);
    const waits = 'const a = await b(); export { a };';
    expect(await markPure(waits)).toBe(waits);
    await expect(markPure('const = 1')).rejects.toThrow('cannot read');
  });
});
