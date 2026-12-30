/**
 * One core for all packages of an app. A provider hands down the language through a context, and a second
 * copy of core would have a context of its own: the parts would then speak English.
 */
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { mkdir, mkdtemp, readdir, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import own from '../../packages/core/package.json' with { type: 'json' };
import { FRAMEWORKS, SOURCES, type Framework } from '../../scripts/library/compile';
import { install, PACK_TIME } from '../support/packed';

let app: string;
beforeAll(async () => {
  app = await mkdtemp(join(tmpdir(), 'najimu-core-'));
  const modules = join(app, 'node_modules');
  await mkdir(modules);
  await install(modules, 'chat', 'charts', 'maps');
  const installed = (name: string): string =>
    dirname(Bun.resolveSync(`${name}/package.json`, import.meta.dir));
  await Promise.all([
    ...['react', 'react-dom', 'scheduler', 'preact', 'hono'].map((name) =>
      symlink(installed(name), join(modules, name)),
    ),
    symlink(installed('@happy-dom/global-registrator'), join(modules, 'registrator')),
  ]);
}, PACK_TIME);
afterAll(() => rm(app, { recursive: true, force: true }));

const HTML: Record<Framework, string> = {
  react: `import { renderToStaticMarkup as html } from 'react-dom/server.edge';`,
  // Preact has no server renderer in this repository: happy-dom draws it instead
  preact: `import { GlobalRegistrator } from 'registrator';
import { render } from 'preact';
GlobalRegistrator.register();
const html = (node) => {
  const host = document.createElement('div');
  render(node, host);
  return host.innerHTML;
};`,
  hono: `const html = String;`,
};

/** An app with a part of four packages, in the provider that `from` gives. It prints its HTML. */
const page = (framework: Framework, from: 'core' | 'ui'): string => `
/** @jsxRuntime automatic */
/** @jsxImportSource ${SOURCES[framework]} */
import { BarChart } from '@najimu/charts/${framework}';
import { ChatInput } from '@najimu/chat/${framework}';
import { WorldMap } from '@najimu/maps/${framework}';
import { Calendar } from '@najimu/ui/${framework}';
import { UiProvider } from '@najimu/${from}/${framework}';
${HTML[framework]}
const nothing = () => undefined;
console.log(html(
  <UiProvider locale="de-DE" words={{ de: [{ send: 'Senden' }] }} styles={false}>
    <Calendar today="2026-12-22" value="2026-12-10" onChange={nothing} />
    <ChatInput label="Message" onSend={nothing} />
    <BarChart label="Orders" data={[{ month: 'Jan', orders: 1420 }]} x="month"
      series={[{ key: 'orders', label: 'Orders' }]} />
    <WorldMap label="Users" data={[{ country: 'FR', users: 12 }]} value="users" />
  </UiProvider>,
));`;

/** What each package says in German: ui, chat, charts and maps. */
const SAID = ['Dezember', 'Senden', '1.420', 'Frankreich'];

describe.each(FRAMEWORKS)('%s', (framework) => {
  test.each(['core', 'ui'] as const)(
    'the provider of %s reaches the parts of every package, with and without a bundler',
    async (from) => {
      const entry = join(app, `${framework}-${from}.tsx`);
      await Bun.write(entry, page(framework, from));
      const plain = await Bun.$`${process.execPath} ${entry}`.cwd(app).text();
      expect(SAID.filter((word) => !plain.includes(word))).toEqual([]);

      // As in a browser: the other files of each package
      const { outputs } = await Bun.build({
        entrypoints: [entry],
        target: 'browser',
        external: ['registrator'],
        define: { 'process.env.NODE_ENV': '"production"' },
      });
      const js = outputs.find(({ path }) => path.endsWith('.js'));
      const file = join(app, `${framework}-${from}.bundle.js`);
      await Bun.write(file, (await js?.text()) ?? '');
      const bundled = await Bun.$`${process.execPath} ${file}`.cwd(app).text();
      expect(SAID.filter((word) => !bundled.includes(word))).toEqual([]);
    },
    30_000,
  );
});

test('every package asks for core and the others in exactly its own version', async () => {
  const folder = join(app, 'node_modules/@najimu');
  const names = await readdir(folder);
  expect(names.toSorted()).toEqual(['charts', 'chat', 'core', 'maps', 'theme', 'ui']);
  const asked = await Promise.all(
    names.map(async (name) => {
      const manifest = (await Bun.file(join(folder, name, 'package.json')).json()) as {
        dependencies?: Record<string, string>;
        peerDependencies?: Record<string, string>;
      };
      expect(Object.keys(manifest.peerDependencies ?? {}).join('\n')).not.toContain('@najimu/');
      return Object.values(manifest.dependencies ?? {});
    }),
  );
  expect([...new Set(asked.flat())]).toEqual([own.version]);
});

test('no package has the provider in its own scripts, only core', async () => {
  const folder = join(app, 'node_modules/@najimu');
  const files = await Array.fromAsync(new Bun.Glob('*/**/*.js').scan({ cwd: folder }));
  const having = await Promise.all(
    files.map(async (file) => {
      const js = await Bun.file(join(folder, file)).text();
      return js.includes('"data-najimu-theme"') && js.includes('createContext(') ? [file] : [];
    }),
  );
  expect([...new Set(having.flat().map((file) => file.split('/')[0]))]).toEqual(['core']);
});
