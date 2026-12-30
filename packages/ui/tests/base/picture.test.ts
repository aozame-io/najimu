/** The pictures of all components, with the decoder that the app gave to the provider. */
import { afterEach, beforeEach, describe, expect, mock, test } from 'bun:test';

import { h, type ComponentType } from 'preact';

import { flush, setupDom } from '../../../../tests/support/dom';
import { all, clear, draw, one } from '../../../../tests/support/stage';

setupDom();
const ui = await import('../../src/jsx/index');
const { Picture } = await import('../../src/jsx/internal');
const { UiProvider } = await import('@najimu/core/preact');

const settle = (): Promise<void> => flush(60);
const src = (at = 0): string | null | undefined => all('img')[at]?.getAttribute('src');
const fail = (at = 0): void => void all('img')[at]?.dispatchEvent(new Event('error'));

const made: Blob[] = [];
const gone: string[] = [];
beforeEach(() => {
  made.length = 0;
  gone.length = 0;
  Object.assign(URL, {
    createObjectURL: (blob: Blob) => `blob:${String(made.push(blob))}`,
    revokeObjectURL: (address: string) => void gone.push(address),
  });
});
afterEach(async () => {
  clear();
  await settle();
});

const png = async (): Promise<Blob> => new Blob(['png'], { type: 'image/png' });
type Drawn = { decodeImage?: (src: string) => Promise<Blob | string>; children: unknown };
const App = ({ children, ...given }: Drawn) =>
  h(UiProvider as ComponentType<object>, given, children as never);

describe('a picture that the browser does not show', () => {
  test('is decoded by the provider, and shows nothing broken meanwhile', async () => {
    const work = Promise.withResolvers<Blob>();
    const decodeImage = mock(() => work.promise);
    draw(App, { decodeImage, children: h(ui.Avatar, { name: 'Ada Lovelace', src: 'ada.heic' }) });
    expect(src()).toBe('ada.heic');
    fail();
    await settle();
    expect(src()).toStartWith('data:image/gif');
    // A page may forbid that address too: it is not the picture that failed
    fail();
    await settle();
    expect(decodeImage.mock.calls).toEqual([['ada.heic']] as never);
    work.resolve(await png());
    await settle();
    expect(src()).toBe('blob:1');
    expect(one('img').getAttribute('alt')).toBe('Ada Lovelace');
  });
  test('without a decoder, or when it gives up, has failed as before', async () => {
    draw(App, { children: h(ui.Avatar, { name: 'Ada Lovelace', src: 'ada.heic' }) });
    fail();
    await settle();
    expect(one('[role="img"]').textContent).toBe('AL');
    clear();
    const decodeImage = mock(() => Promise.reject(new Error('no HEIC')));
    draw(App, { decodeImage, children: h(ui.Avatar, { name: 'Ada Lovelace', src: 'ada.heic' }) });
    fail();
    await settle();
    fail();
    await settle();
    expect(one('[role="img"]').textContent).toBe('AL');
    expect(decodeImage).toHaveBeenCalledTimes(1);
  });
  test('is decoded once for all places, and let go with the last', async () => {
    const decodeImage = mock(png);
    const show = (count: number): void =>
      draw(App, {
        decodeImage,
        children: Array.from({ length: count }, (_, key) =>
          h(Picture, { key, src: 'a.heic', alt: '' }),
        ),
      });
    show(3);
    [0, 1, 2].forEach(fail);
    await settle();
    expect([src(0), src(1), src(2)]).toEqual(['blob:1', 'blob:1', 'blob:1']);
    expect(decodeImage).toHaveBeenCalledTimes(1);
    show(1);
    await settle();
    expect(gone).toEqual([]);
    show(0);
    await settle();
    expect(gone).toEqual(['blob:1']);
  });
  test('that is replaced and comes back is decoded again: its file was let go', async () => {
    const decodeImage = mock(png);
    const show = (file: string): void =>
      draw(App, { decodeImage, children: h(Picture, { src: file, alt: '' }) });
    show('a.heic');
    fail();
    await settle();
    show('b.png');
    await settle();
    expect([src(), gone]).toEqual(['b.png', ['blob:1']] as never);
    show('a.heic');
    await settle();
    expect(src()).toBe('a.heic');
    fail();
    await settle();
    expect(src()).toBe('blob:2');
  });
  test('that goes before the decoder is done leaves nothing behind', async () => {
    const work = Promise.withResolvers<Blob>();
    draw(App, {
      decodeImage: () => work.promise,
      children: h(Picture, { src: 'a.heic', alt: '' }),
    });
    fail();
    await settle();
    clear();
    work.resolve(await png());
    await settle();
    expect(gone).toEqual(['blob:1']);
  });
  test('its own decoder comes before that of the provider, and a provider inside keeps the outer one', async () => {
    const outer = mock(async () => 'outer.png');
    const own = mock(async () => 'own.png');
    draw(App, {
      decodeImage: outer,
      children: h(App, {
        children: [
          h(Picture, { key: 1, src: 'a.heic', alt: '', decode: own }),
          h(Picture, { key: 2, src: 'a.heic', alt: '' }),
        ],
      }),
    });
    fail(0);
    fail(1);
    await settle();
    expect([src(0), src(1)]).toEqual(['own.png', 'outer.png']);
  });
  test('that failed before the script of the page ran is decoded too', async () => {
    const was = Object.getOwnPropertyDescriptors(HTMLImageElement.prototype);
    Object.defineProperties(HTMLImageElement.prototype, {
      complete: { configurable: true, get: () => true },
      naturalWidth: { configurable: true, get: () => 0 },
      decode: { configurable: true, value: () => Promise.reject(new Error('broken')) },
    });
    try {
      const decodeImage = mock(async () => 'made.png');
      draw(App, { decodeImage, children: h(Picture, { src: 'a.heic', alt: '' }) });
      await settle();
      expect(src()).toBe('made.png');
      expect(decodeImage).toHaveBeenCalledTimes(1);
    } finally {
      (['complete', 'naturalWidth', 'decode'] as const).forEach((name) => {
        const own = was[name as keyof typeof was];
        Reflect.deleteProperty(HTMLImageElement.prototype, name);
        if (own !== undefined) Object.defineProperty(HTMLImageElement.prototype, name, own);
      });
    }
  });
});
