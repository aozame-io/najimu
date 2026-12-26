/** `@najimu/ui/drag`, `@najimu/devtools/draw` and the like as they go out: scripts that know no framework, and that all of them take. */
import { afterAll, beforeAll, expect, test } from 'bun:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { FRAMEWORKS } from '../../../scripts/library/compile';
import { nodeLoads } from '../../../tests/nodeLoads';
import { install, PACK_TIME } from '../../../tests/packed';

let dir: string;
beforeAll(async () => {
  dir = await mkdtemp(join(tmpdir(), 'najimu-drag-'));
  await install(join(dir, 'node_modules'), 'ui', 'devtools');
}, PACK_TIME);
afterAll(() => rm(dir, { recursive: true, force: true }));
const read = (file: string): Promise<string> =>
  Bun.file(join(dir, 'node_modules/@najimu', file)).text();

test('it has no framework, no styles and no component in it, and loads where there is no page', async () => {
  expect(await read('ui/drag.js')).not.toMatch(/\bimport\b|use client/u);
  const names = `import * as drag from '@najimu/ui/drag'; console.log(Object.keys(drag).sort().join(' '));`;
  await Bun.write(join(dir, 'names.mjs'), names);
  await nodeLoads(join(dir, 'names.mjs'));
  const said = await Bun.$`bun names.mjs`.cwd(dir).text();
  expect(said).toBe(
    'dragArea dragHandle dragItem dragList dropPlace moveBetween moveInTree moveItems\n',
  );
});

test('drawing is one script too, and its components take it from there', async () => {
  expect(await read('devtools/draw.js')).not.toMatch(/\bimport\b|use client/u);
  await Bun.write(
    join(dir, 'drawNames.mjs'),
    `import * as draw from '@najimu/devtools/draw'; console.log(Object.keys(draw).sort().join(' '));`,
  );
  await nodeLoads(join(dir, 'drawNames.mjs'));
  const said = await Bun.$`bun drawNames.mjs`.cwd(dir).text();
  expect(said).toBe('drawOnArea drawOnPage drawingSvg historyKey\n');
  await Promise.all(
    FRAMEWORKS.map(async (framework) => {
      expect(await read(`devtools/${framework}/index.js`)).toMatch(
        /drawingSvg.* from '\.\.\/draw\.js'/u,
      );
      expect(await read(`devtools/${framework}/drawArea.js`)).not.toContain('najimuDraw');
    }),
  );
});

test('the tools over a page are one script too', async () => {
  expect(await read('devtools/page.js')).not.toMatch(/\bimport\b|use client/u);
  await Bun.write(
    join(dir, 'pageNames.mjs'),
    `import * as page from '@najimu/devtools/page'; console.log(Object.keys(page).sort().join(' '));`,
  );
  await nodeLoads(join(dir, 'pageNames.mjs'));
  const said = await Bun.$`bun pageNames.mjs`.cwd(dir).text();
  expect(said).toBe(
    `${[
      'FORMATS RULER_SIZE VISION VISION_FILTER_DEFS canvasScale contrastWith createHoverOverlay',
      'createInspector createRulers describeBoxes elementAt emulatePage formatColor inspectPage',
      'measurePage pickColor pickPixel pointAtColor sameColor variablesWith',
    ].join(' ')}\n`,
  );
  await Promise.all(
    FRAMEWORKS.map(async (framework) => {
      expect(await read(`devtools/${framework}/pageTools.js`)).not.toContain('najimuRuler');
    }),
  );
});

test('pictures of the page are one script too, with the library that draws them in it', async () => {
  expect(await read('devtools/picture.js')).not.toMatch(
    /^import\b|from 'modern-screenshot|use client/mu,
  );
  await Bun.write(
    join(dir, 'pictureNames.mjs'),
    `import * as picture from '@najimu/devtools/picture'; console.log(Object.keys(picture).sort().join(' '));`,
  );
  await nodeLoads(join(dir, 'pictureNames.mjs'));
  const said = await Bun.$`bun pictureNames.mjs`.cwd(dir).text();
  expect(said).toBe('pictureOf savePicture\n');
  await Promise.all(
    FRAMEWORKS.map(async (framework) => {
      expect(await read(`devtools/${framework}/pictureButton.js`)).not.toContain('foreignObject');
    }),
  );
});

test('the components of each framework take it from there, so it is not in an app twice', async () => {
  await Promise.all(
    FRAMEWORKS.map(async (framework) => {
      expect(await read(`ui/${framework}/index.js`)).toMatch(/dragItem.* from '\.\.\/drag\.js'/u);
      expect(await read(`ui/${framework}/dragArea.js`)).not.toContain('drag-room');
    }),
  );
});
