/** The catalog itself, around the stories: what the tab of the browser shows. */
import { expect, test } from '@playwright/test';

import { FAVICON } from '../site/logo';
import { urlOf } from './catalogs';

const ICONS = 'link[rel~="icon"]';

test('the tab should show the logo of Najimu, and not that of Soroe', async ({ page }) => {
  await page.goto(`${urlOf('preact')}/?path=/story/components-button--default`);
  // The list of stories is there once the script of the catalog has run
  await expect(page.getByRole('button', { name: 'Button', exact: true }).first()).toBeVisible();
  await expect(page.locator(ICONS)).toHaveCount(1);
  await expect(page.locator(ICONS)).toHaveAttribute('href', FAVICON);
  const width = await page.evaluate(async (src) => {
    const image = Object.assign(new Image(), { src });
    await image.decode();
    return image.width;
  }, FAVICON);
  expect(width).toBeGreaterThan(0);
});

test('the icon should be there before the script of the catalog', async ({ page }) => {
  await page.route(/\/assets\/.*\.js/u, (route) => route.abort());
  await page.goto(`${urlOf('preact')}/`);
  await expect(page.locator(ICONS)).toHaveCount(1);
  await expect(page.locator(ICONS)).toHaveAttribute('href', FAVICON);
});
