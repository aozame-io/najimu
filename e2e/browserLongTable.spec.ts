/**
 * 1 万行の表を、本物のブラウザーで送る。描く行が変わっても、見ている所が動かず、空白が出ないか。
 * 上に行が足されたときに見ている所を保つのはブラウザーなので、3 つのブラウザーで見る。
 */
import { expect, test, type Page } from '@playwright/test';

import { openStory } from './browserParts';

const STORY = 'components-datatable--many-rows';

/** The rows that show in the box, and how much of it is empty. */
const inSight = (page: Page): Promise<{ first: number; blank: number; rows: number }> =>
  page.getByRole('table').evaluate((table) => {
    const box = table.parentElement?.closest('[style*="overflow"]');
    if (!box) throw new Error('no box');
    const { top, bottom } = box.getBoundingClientRect();
    const shows = (el: Element): number => {
      const own = el.getBoundingClientRect();
      return Math.max(0, Math.min(bottom, own.bottom) - Math.max(top, own.top));
    };
    const rows = [...table.querySelectorAll<HTMLElement>('tbody > [data-row]')];
    const gaps = [...table.querySelectorAll('tbody > [data-gap]')];
    return {
      first: Number(rows.find((row) => shows(row) > 1)?.dataset['row']),
      blank: gaps.reduce((sum, gap) => sum + shows(gap), 0),
      rows: rows.length,
    };
  });

const firstOf = async (page: Page): Promise<number> => {
  const { first } = await inSight(page);
  return first;
};
const blankOf = async (page: Page): Promise<number> => {
  const { blank } = await inSight(page);
  return blank;
};
const rowsOf = async (page: Page): Promise<number> => {
  const { rows } = await inSight(page);
  return rows;
};

test('far down and slowly up again there are rows, each a little before the last', async ({
  page,
}) => {
  await openStory(page, STORY);
  const box = page.locator('[style*="overflow"]').filter({ has: page.getByRole('table') });
  await box.evaluate((el) => {
    el.scrollTop = 200_000;
  });
  await expect.poll(() => firstOf(page)).toBeGreaterThan(1000);
  await expect.poll(() => blankOf(page)).toBeLessThan(1);
  await box.hover();
  const seen = [await inSight(page)];
  // oxlint-disable-next-line no-restricted-syntax -- one turn of the wheel after the other
  for (const _ of Array.from({ length: 15 })) {
    // oxlint-disable-next-line no-await-in-loop -- the same
    await page.mouse.wheel(0, -200);
    // oxlint-disable-next-line no-await-in-loop -- the same
    await page.waitForTimeout(150);
    // oxlint-disable-next-line no-await-in-loop -- the same
    seen.push(await inSight(page));
  }
  expect(Math.max(...seen.map(({ blank }) => blank))).toBeLessThan(1);
  expect(Math.max(...seen.map(({ rows }) => rows))).toBeLessThan(100);
  const steps = seen.slice(1).map(({ first }, i) => (seen[i]?.first ?? 0) - first);
  // 200px are about four rows: none of the steps jumps, and none goes the other way
  expect(Math.min(...steps)).toBeGreaterThanOrEqual(0);
  expect(Math.max(...steps)).toBeLessThan(12);
  expect(steps.reduce((sum, step) => sum + step, 0)).toBeGreaterThan(30);
});

test('all rows are on paper when the page prints itself', async ({ page }) => {
  await openStory(page, STORY);
  const count = await page.evaluate(() => {
    dispatchEvent(new Event('beforeprint'));
    return document.querySelectorAll('tbody > [data-row]').length;
  });
  expect(count).toBe(10_000);
  await page.evaluate(() => dispatchEvent(new Event('afterprint')));
  await expect.poll(() => rowsOf(page)).toBeLessThan(100);
});
