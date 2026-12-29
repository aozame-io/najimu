/** 横の欄が開いていても、本文は読める幅になる。 */
import { expect, test, type Page } from '@playwright/test';

import { boxOf } from './browserParts';
import { open } from './guidePage';

const OUTLINE = 'On this page';
const beside = (page: Page) => page.locator('#guide aside[id$="-aside"]');
const drawer = (page: Page) => page.locator('dialog[open]');
const button = (page: Page) => page.getByRole('banner').getByRole('button', { name: OUTLINE });

test('どの幅でも、本文の1行に日本語が 25 字は入る', async ({ page }) => {
  await open(page, 'components/buttons');
  const text = page.locator('.g-article > p').first();
  const widths = [761, 768, 820, 900, 1024, 1056, 1057, 1280];
  const found = await widths.reduce<Promise<number[]>>(async (before, width) => {
    const all = await before;
    await page.setViewportSize({ width, height: 900 });
    const box = await boxOf(text);
    return [...all, box.width];
  }, Promise.resolve([]));
  expect(Math.min(...found)).toBeGreaterThanOrEqual(25 * 16);
});

test('縦向きのタブレットでは、目次はボタンで引き出し、見出しへ移る', async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 });
  await open(page, 'components/buttons');
  await expect(beside(page)).toBeHidden();
  await expect(button(page)).toHaveCount(1);
  await button(page).click();
  const link = drawer(page).getByRole('link').last();
  const to = await link.getAttribute('href');
  await link.click();
  await expect(drawer(page)).toHaveCount(0);
  expect(new URL(page.url()).hash).toBe(to);
});

test('目次を引き出したまま窓を広げると、目次は本文の横に移る', async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 900 });
  await open(page, 'components/buttons');
  await button(page).click();
  await expect(drawer(page)).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(drawer(page)).toHaveCount(0);
  await expect(beside(page)).toBeVisible();
  await expect(button(page)).toHaveAttribute('aria-expanded', 'true');
});
