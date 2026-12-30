/** The package as npm gets it, bundled as an app would, with real HEIC files in a real Chrome. */
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { warmChrome } from '../../../tests/support/chrome';
import { packHeic } from '../pack';

warmChrome();

const ROOT = join(import.meta.dir, '../../..');
const APP = `import { decodeHeic } from '@najimu/heic';
const seen = async (src) => {
  try {
    const picture = await decodeHeic(src);
    const bitmap = await createImageBitmap(picture);
    const { width, height } = bitmap;
    const page = new OffscreenCanvas(width, height).getContext('2d');
    page.drawImage(bitmap, 0, 0);
    const at = (x, y) => [...page.getImageData(x * width, y * height, 1, 1).data];
    return { type: picture.type, width, height, left: at(0.1, 0.1), right: at(0.9, 0.95) };
  } catch (error) {
    return String(error);
  }
};
globalThis.see = (...all) => Promise.all(all.map(seen));`;

type Seen = { type: string; width: number; height: number; left: number[]; right: number[] };

let dir: string;
let server: Bun.Server<undefined>;
let view: Bun.WebView;
const asked: string[] = [];

/** `/worker/` has the script of the worker, `/alone/` not, as with bundlers that leave it out. */
beforeAll(async () => {
  dir = await mkdtemp(join(tmpdir(), 'najimu-heic-'));
  const own = join(dir, 'node_modules/@najimu/heic');
  await packHeic(own);
  const main = join(dir, 'main.js');
  await Bun.write(main, APP);
  const beside = {
    name: 'heifer',
    setup(build: Bun.PluginBuilder): void {
      build.onResolve({ filter: /^heifer-js$/u }, () => ({
        path: join(ROOT, 'node_modules/heifer-js/index.js'),
      }));
    },
  };
  const bundle = async (entry: string, outdir: string, splitting: boolean): Promise<void> => {
    await Bun.build({
      entrypoints: [entry],
      outdir: join(dir, 'out', outdir),
      target: 'browser',
      splitting,
      plugins: [beside],
    });
  };
  await Promise.all([
    bundle(main, 'worker', true),
    bundle(join(own, 'worker.js'), 'worker', false),
    bundle(main, 'alone', true),
  ]);
  server = Bun.serve({
    port: 0,
    fetch: async (request) => {
      const { pathname, searchParams } = new URL(request.url);
      asked.push(pathname);
      if (pathname.endsWith('/')) {
        const csp = searchParams.get('csp');
        return new Response('<!doctype html><script type="module" src="main.js"></script>', {
          headers: {
            'content-type': 'text/html',
            ...(csp === null ? {} : { 'content-security-policy': csp }),
          },
        });
      }
      const folder = pathname.endsWith('.heic') ? join(ROOT, 'tests/samples') : join(dir, 'out');
      const file = Bun.file(join(folder, pathname));
      return (await file.exists()) ? new Response(file) : new Response('', { status: 404 });
    },
  });
  const path = process.env['BUN_CHROME_PATH'];
  const argv = process.getuid?.() === 0 ? ['--no-sandbox'] : [];
  view = new Bun.WebView({
    backend:
      path === undefined || path === ''
        ? { type: 'chrome', url: false, argv }
        : { type: 'chrome', url: false, path, argv },
  });
}, 120_000);
afterAll(async () => {
  view.close();
  await server.stop(true);
  await rm(dir, { recursive: true, force: true });
});

async function open(page: string): Promise<void> {
  asked.length = 0;
  await view.navigate(`${server.url.href}${page}`);
  // oxlint-disable-next-line no-restricted-syntax -- asks again until the script has run
  for (let i = 0; i < 200; i += 1) {
    // oxlint-disable-next-line no-await-in-loop -- as above
    if (await view.evaluate<boolean>('"see" in globalThis')) return;
    // oxlint-disable-next-line no-await-in-loop -- as above
    await Bun.sleep(25);
  }
  throw new Error('the page did not start');
}
const see = (...files: string[]): Promise<(Seen | string)[]> =>
  view.evaluate(`see(${files.map((file) => `'/heic/${file}.heic'`).join(',')})`);
/** The colors of the sky and of the hill in tests/samples/heic/hills.heic. JPEG moves them a little. */
const isNear = (color: number[] | undefined, wanted: number[]): boolean =>
  wanted.every((value, i) => Math.abs((color?.[i] ?? -99) - value) < 8);

const PAGES = [
  ['in a worker', 'worker/'],
  ['in the page, where the bundler left the worker out', 'alone/'],
  [
    'in the page, where it forbids workers',
    `worker/?csp=${encodeURIComponent("default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'none'")}`,
  ],
] as const;

describe.each(PAGES)('%s', (_where, page) => {
  test('photos are decoded, several at the same time', async () => {
    await open(page);
    const [hills, half, wide] = (await see('hills', 'half', 'wide')) as Seen[];
    expect(hills).toMatchObject({ type: 'image/jpeg', width: 640, height: 360 });
    expect(isNear(hills?.left, [188, 215, 245])).toBe(true);
    expect(isNear(hills?.right, [63, 143, 107])).toBe(true);
    // What can be seen through stays so
    expect(half).toMatchObject({ type: 'image/webp', width: 64, height: 48 });
    expect([half?.left[3], half?.right[3]]).toEqual([255, 0]);
    // No side is longer than 4,096 pixels
    expect(wide).toMatchObject({ width: 4096, height: 82 });
  });
  test('a file that is broken or gone fails alone, and the next one is decoded', async () => {
    await open(page);
    const [broken, gone, hills] = await see('broken', 'gone', 'hills');
    expect(broken).toStartWith('Error');
    expect(gone).toBe('Error: no picture (404)');
    expect(hills).toMatchObject({ width: 640 });
  });
});

test('the decoder loads only with the first HEIC', async () => {
  await open('worker/');
  expect(asked.filter((path) => path.endsWith('.js'))).toEqual(['/worker/main.js']);
  await see('gone');
  expect(asked.filter((path) => path.endsWith('.js'))).toEqual(['/worker/main.js']);
  await see('hills', 'half');
  expect(asked.filter((path) => path.endsWith('.js'))).toEqual([
    '/worker/main.js',
    '/worker/worker.js',
  ]);
});
