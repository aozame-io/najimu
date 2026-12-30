/** 紙に印刷したときの形。押すものは出さず、グラフの色は残す。 */
import { expect, test, type Page } from '@playwright/test';

import { boxOf, openStory } from './browserParts';

/** A4 の幅から、余白を引いたくらい */
const PAPER = { width: 718, height: 1000 };

async function print(page: Page): Promise<void> {
  await page.setViewportSize(PAPER);
  await page.emulateMedia({ media: 'print' });
}

test('AppLayout は、中身だけを紙の幅いっぱいに出す', async ({ page }) => {
  await openStory(page, 'components-applayout--aside-narrow');
  await expect(page.getByRole('banner')).toBeVisible();
  await print(page);
  await expect(page.getByRole('banner')).toBeHidden();
  await expect(page.getByRole('navigation')).toBeHidden();
  await expect(page.locator('aside')).toBeHidden();
  await expect(page.getByText('Nothing to send today.')).toBeVisible();
  const { width } = await boxOf(page.getByRole('main'));
  expect(width).toBe(PAPER.width);
});

test('ダークテーマでも、紙ではライトの色になる', async ({ page }) => {
  await openStory(page, 'components-applayout--default');
  const text = () =>
    page.evaluate(() => {
      document.documentElement.dataset['najimuTheme'] = 'dark';
      return getComputedStyle(document.documentElement).getPropertyValue('--najimu-text');
    });
  const dark = await text();
  await print(page);
  const paper = await text();
  expect(paper).not.toBe(dark);
  await page.evaluate(() => {
    document.documentElement.dataset['najimuTheme'] = 'light';
  });
  expect(
    await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--najimu-text'),
    ),
  ).toBe(paper);
});

test('棒と凡例の印は、背景を印刷しない設定でも残る', async ({ page }) => {
  await openStory(page, 'charts-barchart--line-over');
  await print(page);
  const adjusts = await page
    .locator('li > span, span[style*="bottom"][style*="height"]')
    .evaluateAll((marks) => marks.map((mark) => getComputedStyle(mark).printColorAdjust));
  expect(adjusts.length).toBeGreaterThan(20);
  expect(new Set(adjusts)).toEqual(new Set(['exact']));
  await expect(page.locator('summary')).toBeHidden();
});
