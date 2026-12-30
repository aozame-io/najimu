/**
 * An app with a framework that is too old stops, and says why. npm does not install such a pair, but Bun
 * does without a word, and then only some components break (scripts/library/oldest.ts).
 */
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { cp, mkdir, mkdtemp, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { FRAMEWORKS, type Framework } from '../../scripts/library/compile';
import { install, PACK_TIME } from '../support/packed';

let root: string;
const appOf = (framework: Framework, age: 'new' | 'old'): string =>
  join(root, `${framework}-${age}`);
const installed = (name: string): string =>
  dirname(Bun.resolveSync(`${name}/package.json`, join(import.meta.dir, '../../packages/ui')));

async function replace(path: string, from: string | RegExp, to: string): Promise<void> {
  const text = await Bun.file(path).text();
  const changed = text.replace(from, to);
  if (changed === text) throw new Error(`${path} has no ${String(from)}`);
  await Bun.write(path, changed);
}

/** Makes the installed framework like the last one before: only in what tells the two apart. */
const AGE: Readonly<Record<Framework, (folder: string) => Promise<unknown>>> = {
  react: (folder) =>
    Promise.all(
      ['development', 'production'].map((kind) =>
        replace(
          join(folder, `cjs/react.${kind}.js`),
          /exports\.version = "[^"]+"/u,
          'exports.version = "18.3.1"',
        ),
      ),
    ),
  // Preact 10 takes `ref` out of the props
  preact: async (folder) => {
    await Bun.write(
      join(folder, 'old.mjs'),
      `export * from './dist/preact.mjs';
import { createElement as create } from './dist/preact.mjs';
export const createElement = (type, { ref, ...props }, ...children) => create(type, props, ...children);
`,
    );
    const path = join(folder, 'package.json');
    const own = (await Bun.file(path).json()) as { exports: Record<string, unknown> };
    own.exports['.'] = './old.mjs';
    await Bun.write(path, JSON.stringify(own));
  },
  hono: async (folder) => {
    const path = join(folder, 'package.json');
    const own = (await Bun.file(path).json()) as { exports: Record<string, unknown> };
    if (!Reflect.deleteProperty(own.exports, './handler') || own.exports['./jsx'] === undefined)
      throw new Error('hono has other entries now');
    await Bun.write(path, JSON.stringify(own));
  },
};

beforeAll(async () => {
  root = await mkdtemp(join(tmpdir(), 'najimu-old-'));
  const packages = join(root, 'packages');
  await mkdir(packages);
  await install(packages, 'charts', 'ui');
  await Promise.all(
    FRAMEWORKS.flatMap((framework) =>
      (['new', 'old'] as const).map(async (age) => {
        const modules = join(appOf(framework, age), 'node_modules');
        await mkdir(modules, { recursive: true });
        await cp(join(packages, '@najimu'), join(modules, '@najimu'), { recursive: true });
        const folder = join(modules, framework);
        if (age === 'new') {
          await symlink(installed(framework), folder);
          return;
        }
        await cp(installed(framework), folder, { recursive: true, dereference: true });
        await AGE[framework](folder);
      }),
    ),
  );
}, PACK_TIME);
afterAll(() => rm(root, { recursive: true, force: true }));

const SAYS: Record<Framework, RegExp> = {
  react: /Najimu needs React 19 or later\. This app has 18\.3\.1/u,
  preact: /Najimu needs Preact 11 or later/u,
  hono: /hono\/handler[\s\S]*hono-5-or-later\.js|hono-5-or-later\.js[\s\S]*hono\/handler/u,
};
const PARTS = [
  { name: 'Button', from: 'ui' },
  { name: 'BarChart', from: 'charts' },
];

/** Runs an app with one component, as a server does and as a browser does after a build. */
async function run(framework: Framework, age: 'new' | 'old', { name, from }: (typeof PARTS)[0]) {
  const app = appOf(framework, age);
  const entry = join(app, `${name}.js`);
  await Bun.write(
    entry,
    `import { ${name} } from '@najimu/${from}/${framework}';\nconsole.log(typeof ${name});\n`,
  );
  const start = async (file: string): Promise<string> => {
    const { stdout, stderr } = await Bun.$`${process.execPath} ${file}`.cwd(app).nothrow().quiet();
    return `${stdout.toString()}${stderr.toString()}`;
  };
  const out = join(app, `out-${name}`);
  const build =
    await Bun.$`${process.execPath} build ${entry} --target=browser --minify --outdir=${out}`
      .cwd(app)
      .nothrow()
      .quiet();
  return {
    plain: await start(entry),
    built: build.exitCode === 0 ? await start(join(out, `${name}.js`)) : build.stderr.toString(),
  };
}

describe.each(FRAMEWORKS)('%s', (framework) => {
  test.each(PARTS)('$name stops with an old one, also after a build', async (part) => {
    const { plain, built } = await run(framework, 'old', part);
    expect(plain).toMatch(SAYS[framework]);
    expect(built).toMatch(SAYS[framework]);
  });
  test.each(PARTS)('$name runs with the one it is made with', async (part) => {
    const { plain, built } = await run(framework, 'new', part);
    expect([plain.trim(), built.trim()]).toEqual(['function', 'function']);
  });
});
