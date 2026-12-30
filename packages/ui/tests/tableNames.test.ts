/**
 * On a phone the names of the rows stay in sight beside a table that scrolls sideways, unless cells are merged.
 * In a real Chrome for each framework, with only what the server drew.
 */
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';

import { FRAMEWORKS } from '../../../scripts/library/compile';
import { warmChrome } from '../../../tests/support/chrome';
import { PACK_TIME } from '../../../tests/support/packed';
import { openPages, type Pages } from './openPages';

warmChrome();

let pages: Pages;
beforeAll(async () => {
  pages = await openPages('tablePage');
}, PACK_TIME);
afterAll(() => pages.close());

/** The first cell of the head and of the first row: where it is, whether it has a line, and what moves it. */
const first = async (table: string): Promise<string[]> =>
  JSON.parse(
    await pages.view.evaluate<string>(`JSON.stringify(
      ['thead', 'tbody'].map((part) => {
        const cell = document.querySelector('${table} ' + part + ' tr > :first-child');
        const line = getComputedStyle(cell, '::after').content === 'none' ? 'no line' : 'line';
        return getComputedStyle(cell).position + ', ' + line;
      }))`),
  ) as string[];

describe.each(FRAMEWORKS)('%s', (framework) => {
  beforeAll(async () => {
    await pages.load(framework, false);
    await pages.view.resize(500, 600);
  }, 30_000);

  const stays = ['sticky, line', 'sticky, line'];
  const goes = ['static, no line', 'static, no line'];
  test.each([
    ['#named', stays],
    ['#plain', goes],
    ['#merged', goes],
    ['#section', goes],
    ['#outer', stays],
    ['#outer section, #outer [aria-label="inner"]', stays],
  ])('%s', async (table, expected) => {
    expect(await first(table)).toEqual(expected);
  });

  test('the ground of a name comes only while something is below it', async () => {
    const grounds = await pages.view.evaluate<string[]>(`(async () => {
      const box = document.querySelector('#named [role="region"]');
      box.style.width = '60px';
      const cell = box.querySelector('tbody th');
      const ground = () => new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve(getComputedStyle(cell).backgroundColor)));
      });
      const before = await ground();
      box.scrollLeft = 30;
      const after = await ground();
      const merged = document.querySelector('#merged [role="region"]');
      merged.style.width = '60px';
      merged.scrollLeft = 30;
      await ground();
      return [before, after, getComputedStyle(merged.querySelector('tbody th')).backgroundColor];
    })()`);
    expect(grounds[0]).toBe('rgba(0, 0, 0, 0)');
    expect(grounds[1]).not.toBe('rgba(0, 0, 0, 0)');
    expect(grounds[2]).toBe('rgba(0, 0, 0, 0)');
  });

  test('a row that comes does not have the 2,000 others styled again', async () => {
    const [time = 0, all = 0] = await pages.view.evaluate<number[]>(`(() => {
      const timed = (run) => {
        const from = performance.now();
        run();
        void getComputedStyle(document.querySelector('#many tbody th')).color;
        return performance.now() - from;
      };
      const body = document.querySelector('#many tbody');
      const best = (run) => Math.min(...Array.from({ length: 9 }, () => timed(run)));
      const one = best(() => body.append(body.rows[0].cloneNode(true)));
      const { style } = document.querySelector('#many');
      const all = best(() => {
        style.setProperty('--najimu-text', style.length === 0 || style.getPropertyValue('--najimu-text') === 'red' ? 'blue' : 'red');
      });
      return [one, all];
    })()`);
    // Less than a fifth of what a new color for all of them takes
    expect(time).toBeLessThan(all / 5);
  });
});
