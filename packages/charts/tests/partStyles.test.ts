/**
 * The CSS of one chart, as an app reads it by name. How the charts look with it alone is compared in Chrome, on
 * the stories (apps/catalog/tests/chartStyles.test.ts).
 */
import { afterAll, beforeAll, expect, test } from 'bun:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { install, PACK_TIME } from '../../../tests/support/packed';
import { partsOf } from '../parts';

let app: string;
beforeAll(async () => {
  app = await mkdtemp(join(tmpdir(), 'najimu-chart-styles-'));
  await install(join(app, 'node_modules'), 'charts');
}, PACK_TIME);
afterAll(() => rm(app, { recursive: true, force: true }));

const packed = (path: string): string => join(app, 'node_modules/@najimu/charts', path);
const read = (name: string): Promise<string> =>
  Bun.file(Bun.resolveSync(`@najimu/charts/styles/${name}.css`, app)).text();

test('there is one file for each chart, and none for what is only a part of them', async () => {
  const files = await Array.fromAsync(new Bun.Glob('*.css').scan(packed('styles')));
  const index = await Bun.file(packed('preact/index.js')).text();
  const charts = Array.from(index.matchAll(/from '\.\/(?<name>\w+)\.js'/gu), ({ groups }) => [
    groups?.['name'] ?? '',
  ]).flat();
  expect(files.toSorted()).toEqual(
    charts
      .filter((name) => !['chartStyles', 'words'].includes(name))
      .map((name) => `${name}.css`)
      .toSorted(),
  );
});

test('a file has the shared parts of its chart, and nothing of the others', async () => {
  const [bars, points, spark] = await Promise.all(
    ['barChart', 'scatterChart', 'sparkline'].map(read),
  );
  expect(bars).toContain('.najimu-chart-legend');
  expect(bars).toContain('.najimu-chartLoad-spinner');
  expect(bars).not.toContain('.najimu-scatterChart-');
  expect(points).toContain('.najimu-chart-legend');
  expect(points).toContain('.najimu-scatterChart-picker');
  expect(points).not.toContain('.najimu-timeSeriesChart-');
  expect(spark).toContain('.najimu-sparkline-line');
  expect(spark).not.toContain('.najimu-chart-');
});

test('what a chart needs is followed through the scripts it loads', () => {
  const files = new Map([
    [
      'a.js',
      `import '@najimu/theme/styles.css'; import { b } from './b.js'; import '../pieces/one.css';`,
    ],
    // A circle, as chunks can have
    ['b.js', `import './a.js'; import '../pieces/two.css'; export const b = 1;`],
    ['words.js', `export const words = {};`],
  ]);
  const index = `export { a } from './a.js'; export { b } from './b.js'; export { words } from './words.js';`;
  expect([...partsOf(files, index, ['one', 'three', 'two'])]).toEqual([
    ['a', ['one', 'two']],
    ['b', ['one', 'two']],
  ]);
  expect([...partsOf(files, `export { b } from './b.js';`, ['two'])]).toEqual([['b', ['two']]]);
});
