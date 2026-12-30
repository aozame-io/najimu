/**
 * The rules of `.oxlintrc.json` against props that should not be used. Each snippet is written into a folder
 * with the shape of this repository and given to `bun lint`, as `mise run lint` and CI do: a selector with a
 * mistake in it says nothing at all, and nobody would notice.
 */
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const ROOT = join(import.meta.dir, '../..');

/** In an app, a story or a sample: how elements are written. */
const WRITTEN = {
  html: `<div innerHTML={x} />`,
  'html of React': `<div dangerouslySetInnerHTML={x} />`,
  'html in what is spread': `<div {...{ dangerouslySetInnerHTML: x }} />`,
  'a page as a string': `<iframe title="x" sandbox="" srcDoc={x} />`,
  'a frame without a sandbox': `<iframe title="x" src="/x" />`,
  'a handler as a string': `<div onLoad="go()" />`,
  'a handler as a template': '<div onLoad={`go()`} />',
  'an address that runs': `<a href="javascript:go()">x</a>`,
  'an attribute of old HTML': `<td align="center">x</td>`,
  'an element of old HTML': `<center>x</center>`,
};

/** In a package: how a component takes its props and hands them on. */
const PARTS = {
  'props of an element that take HTML': `type P = ComponentProps<'div'>;`,
  'a prop for HTML': `type P = { innerHTML: string };`,
  'props spread as they come': `const a = (props: P) => <div {...props} />;`,
  'an address as it comes': `const a = ({ href }: P) => <a href={href}>x</a>;`,
  'a new tab with a rel of its own': `const a = <Link href="/a" target="_blank" rel="noopener">x</Link>;`,
  'a field with onSelect': `type P = { name?: string; onSelect: (id: string) => void };`,
  'a field with onSelect, before its name': `type P = { onSelect: (id: string) => void; name?: string };`,
  'a field that gives an event': `type P = { onChange?: (e: FieldEvent) => void };`,
  'a field that gives an event, or nothing': `type P = { onChange?: ((e: Event) => void) | undefined };`,
  'a text field with onChange': `const a = <input type="text" onChange={go} />;`,
  'our text field with onChange': `const a = <TextField label="x" onChange={go} />;`,
};

/** What the same rules leave alone. */
const FINE = {
  'the safe way': `const a = (props: SafeProps<'div'>) => <div {...safeProps(props)} />;`,
  'an address that was read': `const a = ({ href }: P) => <a {...safeHref(href)}>x</a>;`,
  'an address of our own': `const a = <a href="/docs">x</a>;`,
  'one prop of an element': `type Style = ComponentProps<'div'>['style'];`,
  'a field': `type P = { name?: string; value?: string; onChange?: (value: string) => void };`,
  'a list that is not sent': `type P = { selected: string; onSelect: (id: string) => void };`,
  'a text field with onInput': `const a = <TextField label="x" onInput={go} />;`,
  'a checkbox with onChange': `const a = <input type="checkbox" onChange={go} />;`,
  'a handler': `const a = <button type="button" onClick={go}>x</button>;`,
  'the prop align of a component': `const a = <Stack align="center">x</Stack>;`,
};

/** The rules that stop the snippets. Others may complain about them too, for being so short. */
const OURS =
  /no-restricted-syntax|jsx-safety|no-danger|no-script-url|iframe-missing-sandbox|jsx-no-script-url/u;

const fileOf = (at: string, name: string): string =>
  join(at, `${name.replaceAll(/\W+/gu, '-')}.tsx`);

let dir = '';
let said = '';
beforeAll(async () => {
  dir = await mkdtemp(join(tmpdir(), 'najimu-lint-'));
  const config = await Bun.file(join(ROOT, '.oxlintrc.json')).text();
  await Bun.write(
    join(dir, '.oxlintrc.json'),
    config.replace('./node_modules/', `${ROOT}/node_modules/`),
  );
  const write = (at: string, all: Record<string, string>, wrap = (code: string) => code) =>
    Promise.all(
      Object.entries(all).map(([name, code]) =>
        Bun.write(fileOf(join(dir, at), name), `${wrap(code)}\n`),
      ),
    );
  await write('apps/samples', WRITTEN, (code) => `export const a = ${code};`);
  await write('packages/ui/src/jsx', WRITTEN, (code) => `export const a = ${code};`);
  await write('packages/ui/src', PARTS);
  await write('packages/ui/src/fine', FINE);
  const run = Bun.spawn([process.execPath, 'lint', '--no-script', '--max-warnings=0', '.'], {
    cwd: dir,
    stdout: 'pipe',
    stderr: 'pipe',
  });
  said = `${await new Response(run.stdout).text()}${await new Response(run.stderr).text()}`;
  if ((await run.exited) === 0 || !said.includes('no-restricted-syntax')) throw new Error(said);
}, 60_000);
afterAll(() => rm(dir, { recursive: true, force: true }));

/** What our rules said about a file. */
const about = (at: string, name: string): string[] =>
  said.split('\n').filter((line) => line.includes(fileOf(at, name)) && OURS.test(line));

describe.each(['apps/samples', 'packages/ui/src/jsx'])('%s', (at) => {
  test.each(Object.keys(WRITTEN))('%s is stopped', (name) => {
    expect(about(at, name).join('\n')).toContain('error');
  });
});

test.each(Object.keys(PARTS))('packages: %s is stopped', (name) => {
  expect(about('packages/ui/src', name).join('\n')).toContain('error');
});

test.each(Object.keys(FINE))('packages: %s is fine', (name) => {
  expect(about('packages/ui/src/fine', name)).toEqual([]);
});
