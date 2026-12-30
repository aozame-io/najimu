/**
 * Where the name of the app is seen: over the pages, or in the bar. In a real Chrome for each framework, also
 * with only what the server drew.
 */
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';

import { FRAMEWORKS } from '../../../scripts/library/compile';
import { warmChrome } from '../../../tests/support/chrome';
import { PACK_TIME } from '../../../tests/support/packed';
import { openPages, type Pages } from './openPages';

warmChrome();

let pages: Pages;
beforeAll(async () => {
  pages = await openPages('appNames');
}, PACK_TIME);
afterAll(() => pages.close());

/** For each layout: is the name in the bar seen, and that over the pages, and the space below the content. */
const seen = async (): Promise<Record<string, [bar: boolean, side: boolean, end: string]>> =>
  JSON.parse(
    await pages.view.evaluate<string>(`JSON.stringify(Object.fromEntries(
      [...document.querySelectorAll('section')].map((one) => {
        const isSeen = (selector) => one.querySelector(selector)?.checkVisibility({ visibilityProperty: true }) ?? false;
        return [one.id, [
          isSeen('header [class*="title"] > span'),
          isSeen('[class*="side-title"]'),
          getComputedStyle(one.querySelector('main')).paddingBlockEnd,
        ]];
      })))`),
  ) as Record<string, [boolean, boolean, string]>;

describe.each(FRAMEWORKS)('%s', (framework) => {
  test.each([
    ['with only what the server drew', false],
    ['with its script', true],
  ])(
    '%s',
    async (_, isStarted) => {
      await pages.load(framework, isStarted);
      await pages.view.resize(1000, 600);
      await Bun.sleep(300);
      const wide = await seen();
      const names = Object.entries(wide).map(([name, [bar, side]]) => [name, bar, side]);
      expect(names).toEqual([
        ['list', false, true],
        ['sidebar', false, true],
        ['titled', true, false],
        ['rail', true, false],
        ['closed', true, false],
        ['none', true, false],
        ['tabs', false, true],
      ]);
      await pages.view.resize(500, 600);
      const narrow = await seen();
      // The tabs keep clear of the end of the window themselves
      expect(narrow['tabs']?.[2]).toBe('16px');
    },
    30_000,
  );
});
