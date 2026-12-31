/**
 * What a component puts into the app that uses it, so that it does not grow unnoticed. One import too
 * many is enough for that: the English words of all components once came along with each of them.
 */
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { SIZES } from '../../apps/site/homeTexts';
import { install, PACK_TIME } from '../support/packed';

let app: string;
beforeAll(async () => {
  app = await mkdtemp(join(tmpdir(), 'najimu-sizes-'));
  await mkdir(join(app, 'node_modules'));
  await install(join(app, 'node_modules'), 'charts', 'chat', 'dashboard', 'files', 'media', 'ui');
}, PACK_TIME);
afterAll(() => rm(app, { recursive: true, force: true }));

/** An app that uses `names` and nothing else, without the framework. */
async function build(from: string, names: readonly string[]): Promise<Bun.BuildArtifact[]> {
  const entry = join(app, `${names[0] ?? ''}.ts`);
  const all = names.join(', ');
  await Bun.write(entry, `import { ${all} } from '@najimu/${from}/react';\nconsole.log(${all});\n`);
  const { outputs } = await Bun.build({
    entrypoints: [entry],
    external: ['react', 'react/*', 'react-dom'],
    minify: true,
    target: 'browser',
    define: { 'process.env.NODE_ENV': '"production"' },
  });
  return outputs;
}
async function script(from: string, names: readonly string[]): Promise<string> {
  const outputs = await build(from, names);
  return (await outputs.find(({ kind }) => kind === 'entry-point')?.text()) ?? '';
}
const zipped = (js: string): number => Bun.gzipSync(js, { level: 9 }).length;

const FORM = ['Button', 'TextField', 'Select', 'Choices', 'Switch', 'ComboBox', 'DatePicker'];
const PAGE = ['Card', 'List', 'Tabs', 'Badge', 'Avatar', 'DataTable', 'Pagination', 'Loading'];
const OVER = ['Dialog', 'Menu', 'Tooltip', 'Notice', 'UiProvider'];

describe('gzipped, in bytes', () => {
  /**
   * About a tenth above what it was on 2026-12-26. When one is over because the component can do more
   * now, raise it. When it only changed inside, look at what else came along.
   * Every picture can ask the decoder of the app: some 800 with `Avatar`, 500 with `Image`.
   * `ref` and `onBlur` of a control of several elements (lib/fieldFocus.ts) are some 350, once in an app.
   * About 100 of each are the check of the framework's version (scripts/library/oldest.ts)
   */
  const LIMITS = [
    { what: 'Button', from: 'ui', limit: 1100 },
    { what: 'Loading', from: 'ui', limit: 2550 },
    { what: 'Notice', from: 'ui', limit: 4000 },
    { what: 'ComboBox', from: 'ui', limit: 9500 },
    { what: 'DataTable', from: 'ui', limit: 20_500 },
    { what: 'a usual app', from: 'ui', names: [...FORM, ...PAGE, ...OVER], limit: 36_000 },
    { what: 'BarChart', from: 'charts', limit: 7750 },
    { what: 'TimeSeriesChart', from: 'charts', limit: 10_600 },
    { what: 'Chat', from: 'chat', limit: 700 },
    { what: 'Schedule', from: 'dashboard', limit: 13_300 },
    { what: 'FileBrowser', from: 'files', limit: 17_600 },
    { what: 'Image', from: 'media', limit: 6200 },
  ];
  test.each(LIMITS)('$what', async ({ what, from, names = [what], limit }) => {
    const size = zipped(await script(from, names));
    expect(size).toBeGreaterThan(200);
    expect(size).toBeLessThan(limit);
  });
});

// トップページの「軽量」の裏付け。離れたら aozame-io/oss-bench の najimu/ で測り直し、apps/site/sizes.json に写す。束ねる道具が違う分は大きめに見る
const [NAJIMU] = SIZES;
const TWELVE =
  'Button Choice Switch Dialog DialogActions Tabs TabList Tab TabPanel FormField TextField Badge Card Accordion Disclosure Avatar Progress Tooltip';
test.each([
  { what: 'a button', names: 'Button', said: NAJIMU?.button ?? 0 },
  { what: '12 kinds of components', names: TWELVE, said: NAJIMU?.kinds ?? 0 },
])('the front page of the guide says how large $what is', async ({ names, said }) => {
  const outputs = await build('ui', [...names.split(' '), 'UiProvider']);
  const files = await Promise.all(outputs.map((file) => file.text()));
  const size = files.reduce((sum, text) => sum + zipped(text), 0) / 1000;
  expect(files).toHaveLength(2);
  expect(Math.abs(size - said) / said).toBeLessThan(0.15);
});

test('a component brings the English that it says, and not that of the others', async () => {
  const [loading, chart, image] = await Promise.all([
    script('ui', ['Loading']),
    script('charts', ['BarChart']),
    script('media', ['Image']),
  ]);
  expect(loading).toContain('Loading');
  [loading, chart, image].forEach((js) => {
    expect(js).not.toMatch(
      /Subtract|cannot be rolled|Page not found|Edit the guide|Add to Home Screen|Complementary/u,
    );
  });
});
