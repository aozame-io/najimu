/** 上のバーは、トップもほかのページも同じ並びと位置。行き来しても、動いて見えない。 */
import { expect, test, type Page } from '@playwright/test';

import { boxOf } from './browserParts';
import { guideUrl } from './guide';
import { open } from './guidePage';

/** 言語はアドレスで決まる。来た人の言語で移る仕組みに、試験が巻き込まれないようにする */
test.use({ locale: 'en-US' });

/** 画面のいちばん上に並んで見えるものの、名前と左上の位置。目次のボタンは、目次のあるページだけにある */
const placesOf = (page: Page): Promise<string[]> =>
  page.evaluate(() =>
    [
      ...document.querySelectorAll<HTMLElement>(
        '#guide header :is(a, button, summary), [data-sidebar] > :first-child :is(a, button, summary)',
      ),
    ]
      .filter((el) => el.checkVisibility() && el.closest('main, [role="menu"]') === null)
      .map((el) => {
        const { x, y } = el.getBoundingClientRect();
        const name = el.ariaLabel ?? el.textContent.trim();
        // ロゴの右の版は、太さの丸めで 1px まで動く
        return `${name} ${String(Math.round(x / 2) * 2)},${String(Math.round(y))}`;
      })
      .filter((line) => !line.startsWith('On this page'))
      .toSorted(),
  );

[1440, 900, 390].forEach((width) => {
  test(`上のバーは、トップとほかのページで同じ位置（${String(width)}px）`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page, 'components/buttons');
    const inside = await placesOf(page);
    expect(inside.length).toBeGreaterThanOrEqual(5);
    const top = page.getByRole('banner');
    const bar = await boxOf(top);
    await open(page, '');
    expect(await placesOf(page)).toEqual(inside);
    expect(await boxOf(top)).toMatchObject({ y: 0, height: bar.height });
    // 目次の無いページでも、右の端はずれない
    await page.goto(guideUrl('icons'));
    await expect.poll(() => placesOf(page)).toEqual(inside);
  });
});
