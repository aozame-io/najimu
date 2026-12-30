/** The scale of a picture: as asked for, unless the browser or the file cannot hold that many pixels. */
import { afterEach, expect, spyOn, test } from 'bun:test';

import { setupDom } from '../../../tests/support/dom';
import { scaleOf } from '../src/picture/size';

setupDom();

const NONE = 'data:,';
const spies: { mockRestore: () => void }[] = [];
afterEach(() => {
  spies.splice(0).forEach((spy) => {
    spy.mockRestore();
  });
});
/** A browser that gives this for a canvas as long as Chrome draws. */
function browser(gives: () => string): () => number {
  const spy = spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockImplementation(gives);
  spies.push(spy);
  return () => spy.mock.calls.length;
}
const scale = (format: 'png' | 'webp', width: number, height: number, maxPixels = Infinity) =>
  scaleOf({ format, width, height, scale: 2, maxPixels });

test('a picture that fits has the scale that was asked for, without asking the browser', () => {
  const asked = browser(() => NONE);
  expect([scale('png', 800, 600), scale('webp', 800, 600), scale('png', 100, 16_000)]).toEqual([
    2, 2, 2,
  ]);
  expect(asked()).toBe(0);
});

test('the pixels all together and those of a side both count', () => {
  browser(() => 'data:image/png;base64,AA');
  expect(scale('png', 4096, 4096, 4096 ** 2)).toBe(1);
  expect(scale('png', 10, 65_535)).toBe(1);
  expect(scale('png', 65_535 * 2, 10)).toBe(0.5);
  expect(scale('webp', 10, 16_383)).toBe(1);
});

test.each([
  ['gives an empty one', () => NONE],
  [
    'throws',
    () => {
      throw new Error('too long');
    },
  ],
])('a browser that %s for a long canvas gets a shorter one', (_, gives) => {
  browser(gives);
  expect(scale('png', 10, 65_534)).toBe(0.5);
});
