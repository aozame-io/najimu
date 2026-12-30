/** Which files are read as HEIC, and how much of the others is loaded. */
import { afterAll, describe, expect, test } from 'bun:test';
import { join } from 'node:path';

import { fetchHeic, isHeicHead } from '../src/fetchHeic';

const SAMPLES = join(import.meta.dir, '../../../tests/samples/heic');
const text = (written: string): Uint8Array<ArrayBuffer> => new TextEncoder().encode(written);
/** The start of a file of these brands, the main one first. */
const head = (main: string, ...others: string[]): Uint8Array<ArrayBuffer> => {
  const length = 16 + others.length * 4;
  return new Uint8Array([0, 0, 0, length, ...text(`ftyp${main}\0\0\0\0${others.join('')}`), 1, 2]);
};

describe('the first bytes', () => {
  test.each([
    ['a photo of an iPhone', head('heic', 'mif1', 'MiHB', 'heic'), true],
    ['with ten bits', head('heix', 'mif1'), true],
    ['HEIF that names HEVC only beside it', head('mif1', 'heic'), true],
    ['HEIF that names no format', head('mif1', 'miaf'), true],
    ['AVIF', head('avif', 'mif1', 'miaf'), false],
    ['AVIF that says HEIF first', head('mif1', 'avif', 'miaf'), false],
    ['a video', head('isom', 'mp42'), false],
    ['a PNG', new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73]), false],
    ['a page', text('<!doctype html><title>404</title>'), false],
    [
      'a box that says it is a gigabyte',
      new Uint8Array([64, 0, 0, 0, ...text('ftypheic1234')]),
      false,
    ],
    ['less than the name of the box', head('heic').subarray(0, 7), undefined],
    ['less than the brands', head('mif1', 'miaf', 'heic').subarray(0, 18), undefined],
  ])('%s', (_what, bytes, expected) => {
    expect(isHeicHead(bytes)).toBe(expected);
  });
});

describe('the file', () => {
  const cancelled = Promise.withResolvers<undefined>();
  const hills = Bun.file(join(SAMPLES, 'hills.heic'));
  const server = Bun.serve({
    port: 0,
    routes: {
      '/hills': () => new Response(hills),
      // It comes in crumbs, the brands too
      '/slow': async () => {
        const bytes = await hills.bytes();
        return new Response(
          new ReadableStream({
            async start(out) {
              // oxlint-disable-next-line no-restricted-syntax -- one after the other
              for (const [from, to] of [
                [0, 5],
                [5, 17],
                [17, undefined],
              ] as const) {
                out.enqueue(bytes.slice(from, to));
                // oxlint-disable-next-line no-await-in-loop -- as above
                await Bun.sleep(20);
              }
              out.close();
            },
          }),
        );
      },
      '/endless': () =>
        new Response(
          new ReadableStream({
            async pull(out) {
              out.enqueue(text('this is no picture. '));
              await Bun.sleep(5);
            },
            cancel() {
              cancelled.resolve(undefined);
            },
          }),
        ),
      '/short': () => new Response(head('heic').slice(0, 9)),
      '/empty': () => new Response(''),
    },
    fetch: () => new Response(head('heic'), { status: 404 }),
  });
  afterAll(() => server.stop(true));
  const get = (path: string) => fetchHeic(`${server.url.href}${path}`);

  test('is given whole, also when it comes in parts', async () => {
    const whole = await hills.bytes();
    expect(await get('hills')).toEqual(whole);
    expect(await get('slow')).toEqual(whole);
  });
  test('is left where it is no HEIC', async () => {
    await expect(get('endless')).rejects.toThrow('no HEIC file');
    // The server hears of it later
    await cancelled.promise;
  });
  test.each(['short', 'empty'])('fails when it is %s', async (path) => {
    await expect(get(path)).rejects.toThrow('no HEIC file');
  });
  test('fails when it is gone, whatever came instead', async () => {
    await expect(get('gone')).rejects.toThrow('no picture (404)');
  });
});
