/**
 * The Enter that takes a Japanese, Chinese or Korean word is not for the field. Safari tells of it only
 * with the key code, so each field asks `isComposing` of packages/ui/src/shared/keys.ts, which knows that.
 */
import { expect, test } from 'bun:test';
import { join, resolve } from 'node:path';

const PACKAGES = resolve(import.meta.dir, '../../packages');
/** The one place, what hands on the event of each framework to it, and what has its own reason. */
const ALLOWED = new Set([
  'ui/src/keys.ts',
  'ui/jsx/chat/chatKeys.ts',
  // Of an `input` event, which has no key
  'ui/jsx/forms/partsField.tsx',
  // Runs in any page, without the other packages
  'devtools/draw/textField.ts',
]);

test('whether a key belongs to a conversion is asked in one place', async () => {
  const paths = [
    ...new Bun.Glob('*/{src,jsx,dom,drag,draw,page}/**/*.{ts,tsx}').scanSync(PACKAGES),
  ];
  expect(paths.length).toBeGreaterThan(500);
  const own = await Promise.all(
    paths.map(async (path) =>
      /\.isComposing\b|\bkeyCode\b/u.test(await Bun.file(join(PACKAGES, path)).text()) ? path : '',
    ),
  );
  expect(own.filter((path) => path !== '' && !ALLOWED.has(path))).toEqual([]);
});
