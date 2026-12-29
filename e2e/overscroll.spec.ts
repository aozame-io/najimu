/** ページの上と下の端で、ページごと跳ね返らないこと。跳ね返りそのものは Mac と iPhone でしか起きないので、止める指定と、その副作用を見る。 */
import { expect, test, type Page } from '@playwright/test';

import { sampleUrl } from './samples';

const APPS = [
  '',
  'cafe/',
  'monitor/',
  'watch/',
  'trip/',
  'radio/',
  'quiz/',
  'library/en/paper-light.html',
];

const atTheEnds = (page: Page): Promise<string> =>
  page.evaluate(() => {
    const { overscrollBehaviorX: x, overscrollBehaviorY: y } = getComputedStyle(
      document.documentElement,
    );
    return `${x} ${y}`;
  });

APPS.forEach((app) => {
  test(`the sample ${app === '' ? 'list' : app} should stop at its top and bottom, and only there`, async ({
    page,
  }) => {
    await page.goto(sampleUrl(app));
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    expect(await atTheEnds(page)).toBe('auto none');
  });
});

test('should give the bounce back to an app that asks for it in its CSS', async ({ page }) => {
  await page.goto(sampleUrl('cafe/'));
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
  await page.addStyleTag({ content: 'html { overscroll-behavior-y: auto; }' });
  expect(await atTheEnds(page)).toBe('auto auto');
});

test('should scroll the page around an app in an iframe', async ({ page }) => {
  await page.goto(sampleUrl('cafe/'));
  await page.setContent(
    `<body style="margin: 0; height: 6000px"><iframe src="${sampleUrl('quiz/')}" style="width: 600px; height: 400px"></iframe>`,
  );
  await expect(page.frameLocator('iframe').getByRole('heading', { level: 1 })).toBeVisible();
  await page.mouse.move(300, 200);
  await expect(async () => {
    await page.mouse.wheel(0, 400);
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
  }).toPass();
});
