/** The packed design system in a project outside this repository: its types, its build, its page. */
import { afterAll, beforeAll, expect, test } from 'bun:test';
import { cp, mkdir, mkdtemp, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { warmChrome } from '../../../tests/support/chrome';
import { nodeLoads } from '../../../tests/support/nodeLoads';
import { install, PACK_TIME } from '../../../tests/support/packed';
import { info, search } from '../../icons/src/drawings';
import { openView, small, TWICE } from './packedPage';

warmChrome();

let app: string;
let server: Bun.Server<undefined> | undefined;
let view: Bun.WebView | undefined;

beforeAll(async () => {
  app = await mkdtemp(join(tmpdir(), 'najimu-react-app-'));
  await cp(join(import.meta.dir, 'fixtures/reactApp'), app, { recursive: true });
  await install(join(app, 'node_modules'), 'ui', 'icons');
  await mkdir(join(app, 'node_modules/@types'), { recursive: true });
  const installed = (name: string): string =>
    dirname(Bun.resolveSync(`${name}/package.json`, import.meta.dir));
  await Promise.all(
    [
      'react',
      'react-dom',
      'scheduler',
      '@types/react',
      '@types/react-dom',
      'csstype',
      'preact',
      'hono',
    ].map((name) => symlink(installed(name), join(app, 'node_modules', name))),
  );
}, PACK_TIME);
afterAll(async () => {
  view?.close();
  await server?.stop(true);
  await rm(app, { recursive: true, force: true });
});

test('the types fit a strict React project, and a wrong prop is an error', async () => {
  const check = () => Bun.$`bun check --no-script -p .`.cwd(app).nothrow().quiet();
  const good = await check();
  expect(good.exitCode, good.stdout.toString() + good.stderr.toString()).toBe(0);
  const main = join(app, 'main.tsx');
  const source = await Bun.file(main).text();
  await Bun.write(main, source.replace('emphasis="strong"', 'tone="loud"'));
  const bad = await check();
  await Bun.write(main, source);
  expect(bad.exitCode).not.toBe(0);
  expect(bad.stdout.toString() + bad.stderr.toString()).toContain('loud');
}, 30_000);

test('the types fit Preact and hono/jsx too', async () => {
  const names = ['preact', 'hono'];
  await Promise.all(names.map((name) => Bun.write(join(app, `${name}.tsx`), small(name))));
  const config = { extends: './tsconfig.json', include: names.map((name) => `${name}.tsx`) };
  await Bun.write(join(app, 'tsconfig.small.json'), JSON.stringify(config));
  const { exitCode, stdout } = await Bun.$`bun check --no-script -p tsconfig.small.json`
    .cwd(app)
    .nothrow()
    .quiet();
  expect(exitCode, stdout.toString()).toBe(0);
}, 30_000);

test('a bundler takes the same files for the page and for the server, except for hono', async () => {
  const root = join(app, 'node_modules/@najimu/ui');
  const { exports } = (await Bun.file(join(root, 'package.json')).json()) as {
    exports: Record<string, Record<string, string>>;
  };
  // Next.js draws on a server with `node` and `module`: with other files than in the browser, the app
  // and the provider would have two contexts, and the server would draw the default language
  const resolve = (framework: string, ...conditions: string[]): string | undefined =>
    Object.entries(exports[`./${framework}`] ?? {}).find(([name]) =>
      conditions.includes(name),
    )?.[1];
  ['react', 'preact'].forEach((framework) => {
    expect(resolve(framework, 'node', 'module')).toBe(resolve(framework, 'browser', 'module'));
  });
  // Without a bundler: Preact has one file without CSS. React and hono/jsx read the same scripts as a
  // bundler, and `imports` beside them says what their CSS is there, in the order of `exports`
  expect(resolve('preact', 'node')).toBe('./preact.server.js');
  expect(resolve('react', 'node')).toBe('./react/index.js');
  expect(resolve('hono', 'node', 'module')).toBe('./hono/index.js');
  const hono = (await Bun.file(join(root, 'hono/package.json')).json()) as {
    imports: Record<string, Record<string, string>>;
  };
  const style = hono.imports['#style/*'] ?? {};
  expect(['types', ...Object.keys(style)]).toEqual(Object.keys(exports['./hono'] ?? {}));
  expect([style['browser'], style['node']]).toEqual([
    '@najimu/ui/styles/*',
    '@najimu/ui/styles/given.js',
  ]);
  // A server component hands `ja` to the provider: it has functions, so only a reference can go
  const index = await Bun.file(join(root, 'react/index.js')).text();
  const from = (name: string) =>
    new RegExp(`\\b${name}\\b.* from '\\./(.+)'`, 'u').exec(index)?.[1];
  const words = await Promise.all(
    ['en', 'ja', 'zhHans'].map((name) => Bun.file(join(root, `react/${from(name)}`)).text()),
  );
  expect(words.map((js) => js.startsWith("'use client';"))).toEqual([true, true, true]);
  expect(await Bun.file(join(root, 'react/dates.js')).text()).not.toContain('use client');
});

test('a component brings its own styles, and not those of the others', async () => {
  const entry = join(app, 'one.ts');
  await Bun.write(entry, "import { Button } from '@najimu/ui/react';\nconsole.log(Button);\n");
  const { outputs } = await Bun.build({ entrypoints: [entry] });
  const css = await outputs.find(({ path }) => path.endsWith('.css'))?.text();
  expect(css).toContain('.najimu-button-btn');
  expect(css).toContain('--najimu-accent:');
  expect(css).not.toContain('.najimu-table');
  expect(css).not.toContain('.najimu-field');
  const js = await outputs.find(({ path }) => path.endsWith('.js'))?.text();
  expect(js).not.toContain('drag-room');
  // Each component from its own file, else a bundler has to look into them all
  const index = await Bun.file(join(app, 'node_modules/@najimu/ui/react/index.js')).text();
  expect(
    index
      .split('\n')
      .filter(
        (line) => !/^(?:export \{.+\} from '(?:\.{1,2}|@najimu\/core)\/[^']+';)?$/u.test(line),
      ),
  ).toEqual([]);
});

test('a component brings only the icons it draws itself', async () => {
  const entry = join(app, 'icons.ts');
  await Bun.write(entry, "import { Notice } from '@najimu/ui/react';\nconsole.log(Notice);\n");
  const { outputs } = await Bun.build({ entrypoints: [entry], external: ['react', 'react/*'] });
  const js = await outputs.find(({ path }) => path.endsWith('.js'))?.text();
  expect(js).toContain(info);
  expect(js).not.toContain(search);
  expect(js).not.toContain('eyedropper');
});

test('hono/jsx on a server without a bundler: the provider writes the styles, once', async () => {
  await Bun.write(join(app, 'hono.tsx'), small('hono'));
  await Bun.write(
    join(app, 'server.ts'),
    "import { page } from './hono';\nconsole.log(JSON.stringify([page('abc'), page(undefined, false)].map(String)));\n",
  );
  const [styled, plain] = (await Bun.$`bun server.ts`.cwd(app).json()) as [string, string];
  expect(styled.match(/<style[^>]*>/gu)).toEqual(['<style nonce="abc">']);
  expect(styled.split('.najimu-button-btn {').length).toBe(2);
  expect(styled).toContain('class="najimu-button-btn najimu-button-is-strong"');
  expect(plain).not.toContain('<style');
});

test('Node.js, which cannot import CSS, draws the components of each framework', async () => {
  await Bun.write(
    join(app, 'node.mjs'),
    `import { jsx } from 'hono/jsx';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import * as hono from '@najimu/ui/hono';
import * as preact from '@najimu/ui/preact';
import * as react from '@najimu/ui/react';
const page = (h, ui) => h(ui.UiProvider, null, h(ui.Button, { emphasis: 'strong' }, 'Go'));
console.log(JSON.stringify([
  renderToString(page(createElement, react)),
  String(page(jsx, hono)),
  [preact, react, hono].map((ui) => Object.keys(ui).length),
]));
`,
  );
  // Bun reads CSS where Node.js stops, so what Node.js would load is looked at first
  expect(await nodeLoads(join(app, 'node.mjs'))).toBeGreaterThan(100);
  const [react, hono, [first, ...others]] = (await Bun.$`bun node.mjs`.cwd(app).json()) as [
    string,
    string,
    number[],
  ];
  expect(react).toContain('class="najimu-button-btn najimu-button-is-strong"');
  // React gets its CSS from the app's bundle for the browser, hono from the provider
  expect(react).not.toContain('<style');
  expect(hono).toContain('.najimu-button-btn {');
  expect(first).toBeGreaterThan(100);
  expect(others).toEqual([first ?? 0, first ?? 0]);
});

test('a small app works: a form, a menu, a notice and the dark theme', async () => {
  const built = await Bun.build({
    entrypoints: [join(app, 'index.html')],
    outdir: join(app, 'out'),
    define: { 'process.env.NODE_ENV': '"production"' },
  });
  expect(built.success).toBe(true);
  server = Bun.serve({
    port: 0,
    fetch: (request) => {
      const { pathname } = new URL(request.url);
      return new Response(Bun.file(join(app, 'out', pathname === '/' ? 'index.html' : pathname)));
    },
  });
  const page = openView();
  view = page;
  await page.navigate(server.url.href);
  // The provider and the bundler do not both bring the styles
  const [rules, twice] = JSON.parse(await page.evaluate<string>(TWICE)) as [number, string[]];
  expect(rules).toBeGreaterThan(50);
  expect(twice).toEqual([]);
  const settle = (): Promise<unknown> =>
    page.evaluate('new Promise((r) => setTimeout(() => requestAnimationFrame(() => r(1)), 50))');
  const text = async (): Promise<string> => {
    await settle();
    return page.evaluate<string>('document.body.innerText');
  };
  const background = (): Promise<string> =>
    page.evaluate<string>('getComputedStyle(document.body).backgroundColor');

  await page.click('button[type="submit"]');
  expect(await text()).toContain('Write a name.');
  expect(await page.evaluate<string>('document.activeElement.name')).toBe('name');
  await page.type('Ren');
  await page.press('Enter');
  expect(await text()).toContain('Ren was invited.');

  await page.click('summary');
  await page.click('[role="menuitem"]');
  expect(await text()).not.toContain('Aoi');

  const light = await background();
  await page.click('label:has([role="switch"])');
  await settle();
  expect(await background()).not.toBe(light);
}, 30_000);
