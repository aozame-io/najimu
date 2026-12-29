/** 左右の欄を両方出すアプリでも、縦向きのタブレットで本文を読める幅が残る。 */
import { expect, test, type Page } from '@playwright/test';

import { boxOf, openStory } from './browserParts';

const beside = (page: Page) => page.locator('aside[aria-label="Details"]');
const button = (page: Page) =>
  page.getByRole('banner').getByRole('button', { name: 'Details', exact: true });
const drawer = (page: Page) => page.getByRole('dialog', { name: 'Details' });

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 });
  // It has both sides, and no play function that opens the drawer
  await openStory(page, 'components-applayout--aside-narrow');
});

test('どの幅でも、本文に 460px は残る', async ({ page }) => {
  const widths = [761, 768, 820, 900, 1024, 1056, 1057, 1280];
  const found = await widths.reduce<Promise<number[]>>(async (before, width) => {
    const all = await before;
    await page.setViewportSize({ width, height: 900 });
    const box = await boxOf(page.getByText('Nothing to send today.'));
    return [...all, box.width];
  }, Promise.resolve([]));
  expect(Math.min(...found)).toBeGreaterThanOrEqual(460);
});

test('縦向きのタブレットでは、右の欄はボタンで引き出す', async ({ page }) => {
  await expect(beside(page)).toBeHidden();
  await expect(button(page)).toHaveCount(1);
  await button(page).click();
  await expect(drawer(page)).toBeVisible();
  await expect(drawer(page).getByRole('button', { name: 'Print the label' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(drawer(page)).toBeHidden();
  await expect(button(page)).toBeFocused();
});

test('引き出したまま横向きにすると、欄は本文の横に移る', async ({ page }) => {
  await button(page).click();
  await expect(drawer(page)).toBeVisible();
  await page.setViewportSize({ width: 1180, height: 820 });
  await expect(drawer(page)).toBeHidden();
  await expect(beside(page)).toBeVisible();
  await expect(button(page)).toHaveAttribute('aria-expanded', 'true');
});
