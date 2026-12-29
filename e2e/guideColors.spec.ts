/** ガイドの色。どのページも同じ地と文字で、選んだ明暗に付いてくる。 */
import { expect, test, type Page } from '@playwright/test';

import { open } from './guidePage';

/** 言語はアドレスで決まる。来た人の言語で移る仕組みに、試験が巻き込まれないようにする */
test.use({ locale: 'en-US' });

/** その部分の文字の色と、後ろに見えている地の色 */
const colorsOf = (page: Page, part: string): Promise<{ text: string; ground: string }> =>
  page
    .locator(part)
    .first()
    .evaluate((el) => {
      const around = [...document.querySelectorAll('*')].filter((other) => other.contains(el));
      const grounds = around.map((other) => getComputedStyle(other).backgroundColor);
      return {
        text: getComputedStyle(el).color,
        ground: grounds.findLast((color) => color !== 'rgba(0, 0, 0, 0)') ?? 'none',
      };
    });

(['light', 'dark'] as const).forEach((system) => {
  const other = system === 'light' ? 'dark' : 'light';
  test(`端末が ${system} でも、選んだ明暗に、トップもほかのページも同じ色でそろう`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: system });
    await open(page, 'components/buttons');
    const seen = await colorsOf(page, '.g-article > ul > li');
    await page.getByRole('button', { name: new RegExp(`${other} theme`, 'iu') }).click();
    await expect.poll(() => colorsOf(page, '.g-article > ul > li')).not.toEqual(seen);
    const chosen = await colorsOf(page, '.g-article > ul > li');
    const inside = page.locator('iframe.najimu-example').first().contentFrame();
    await expect(inside.locator('body')).toHaveCSS('background-color', chosen.ground);

    await open(page, '');
    const parts = ['h1', '.g-hero .g-lead', '#g-stage-title', '.g-facts span', '.g-prose p'];
    const all = await Promise.all(parts.map((part) => colorsOf(page, `.g-front ${part}`)));
    expect(all).toEqual(parts.map(() => chosen));
  });
});

(['light', 'dark'] as const).forEach((colorScheme) => {
  test(`横のメニューの開いているページは、薄めた墨で塗る（${colorScheme}）`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await open(page, 'components/buttons');
    const current = '[data-sidebar] a[aria-current="page"]';
    const { ground } = await colorsOf(page, current);
    const alpha = Number(/[,/] ?(?<alpha>0?\.\d+)\)$/u.exec(ground)?.groups?.['alpha']);
    expect(alpha).toBeCloseTo(colorScheme === 'light' ? 0.18 : 0.2, 2);
  });
});

test('見本を読み込んでいる間に明暗を替えても、見本に伝わる', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  const { promise: chosen, resolve: letGo } = Promise.withResolvers<undefined>();
  await page.route('**/ui-examples/main.js', async (route) => {
    await chosen;
    await route.continue();
  });
  const asked = page.waitForRequest('**/ui-examples/main.js');
  await open(page, 'components/buttons');
  await asked;
  await page.getByRole('button', { name: /dark theme/iu }).click();
  letGo(undefined);
  const { ground } = await colorsOf(page, '.g-article > ul > li');
  const inside = page.locator('iframe.najimu-example').first().contentFrame();
  await expect(inside.getByRole('button', { name: 'Save' })).toBeVisible();
  await expect(inside.locator('body')).toHaveCSS('background-color', ground);
});
