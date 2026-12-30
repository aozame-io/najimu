/** `@najimu/ui/dom` and the drawings of `@najimu/icons` as they go out: no framework, and only the CSS of what an app uses. */
import { afterAll, beforeAll, expect, test } from 'bun:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { nodeLoads } from '../../../tests/support/nodeLoads';
import { install, PACK_TIME } from '../../../tests/support/packed';
import { activity } from '../../icons/src/drawings';

let dir: string;
beforeAll(async () => {
  dir = await mkdtemp(join(tmpdir(), 'najimu-dom-'));
  await install(join(dir, 'node_modules'), 'ui', 'icons');
}, PACK_TIME);
afterAll(() => rm(dir, { recursive: true, force: true }));

const TOOL = `import { drawing, toolButton } from '@najimu/ui/dom';
import { search } from '@najimu/icons/drawings';
import { search as solid } from '@najimu/icons/drawings/solid';
export const el = (): HTMLButtonElement =>
  toolButton({ icon: drawing(search, solid), label: 'Search', onClick: () => undefined });
`;

test('an app gets the parts it uses, with only their CSS and no framework', async () => {
  const entry = join(dir, 'app.ts');
  await Bun.write(entry, `${TOOL}document.body.append(el());\n`);
  const { outputs } = await Bun.build({ entrypoints: [entry], target: 'browser' });
  const text = async (end: string): Promise<string> =>
    (await outputs.find(({ path }) => path.endsWith(end))?.text()) ?? '';
  const css = await text('.css');
  expect(css).toContain('.najimu-toolbar-tool');
  expect(css).toContain('--najimu-accent:');
  expect(css).not.toContain('.najimu-field');
  expect(css).not.toContain('.najimu-badge');
  // The frameworks are not installed here, so the build itself says that none is needed
  const js = await text('.js');
  expect(js).toContain('najimu-toolbar-tool');
  expect(js).not.toContain('najimu-toolSelect');
  // One of 221 drawings
  expect(js).not.toContain(activity);
});

test('a server without a bundler loads it, and writes an error screen', async () => {
  const file = join(dir, 'server.mjs');
  await Bun.write(
    file,
    `import { errorArtSvg } from '@najimu/ui/dom';\nconsole.log(errorArtSvg('notFound'));\n`,
  );
  await nodeLoads(file);
  expect(await Bun.$`bun server.mjs`.cwd(dir).text()).toMatch(/^<svg .*<\/svg>\n$/su);
});

test('its types need no framework, and a wrong prop is an error', async () => {
  const config = {
    compilerOptions: {
      strict: true,
      module: 'preserve',
      target: 'esnext',
      lib: ['esnext', 'dom', 'dom.iterable'],
      types: [],
      noEmit: true,
    },
    files: ['types.ts'],
  };
  await Bun.write(join(dir, 'tsconfig.json'), JSON.stringify(config));
  const check = async (source: string): Promise<string> => {
    await Bun.write(join(dir, 'types.ts'), source);
    const { stdout, stderr } = await Bun.$`bun check --no-script -p .`.cwd(dir).nothrow().quiet();
    return stdout.toString() + stderr.toString();
  };
  expect(await check(TOOL)).toContain('No type errors');
  expect(await check(TOOL.replace("label: 'Search'", 'label: 1'))).toContain('TS2322');
}, 30_000);
