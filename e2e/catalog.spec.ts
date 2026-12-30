/** The catalog itself, around the stories: what the tab of the browser shows, and its colors. */
import { expect, test } from '@playwright/test';

import { LOOKS } from '../apps/catalog/.soroe/looks';
import { FAVICON } from '../apps/site/logo';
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

/** `#0f1012` → `rgb(15, 16, 18)`, as a browser says it. */
const rgb = (hex: string): string =>
  `rgb(${[1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16)).join(', ')})`;

(['light', 'dark'] as const).forEach((colorScheme) => {
  test.describe(`the first visit, in ${colorScheme}`, () => {
    test.use({ colorScheme });

    // The link in the comment on a PR opens /review/, which has no canvas
    ['/grid/', '/review/', '/story/components-button--default'].forEach((path) => {
      test(`should have our colors and logo at ${path} before a story is drawn`, async ({
        page,
      }) => {
        await page.route(/\/iframe\.html/u, (route) => route.abort());
        await page.goto(`${urlOf('preact')}/?path=${path}`);
        const look = LOOKS[colorScheme];
        await expect(page.locator('body')).toHaveCSS('background-color', rgb(look.appBg));
        await expect(page.locator(`img[src="${look.brandImage}"]`).first()).toBeVisible();
      });
    });
  });
});
