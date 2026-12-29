/** ガイドのコードの欄 */
import { devices, expect, test, type Page } from '@playwright/test';

import { guideUrl } from './guide';
import { open } from './guidePage';

const { defaultBrowserType: _, ...phone } = devices['Pixel 7'];

[
  { name: 'パソコン', use: {} },
  { name: 'スマホ', use: phone },
].forEach(({ name, use }) => {
  test.describe(name, () => {
    test.use(use);

    test('コピーのボタンは、ファイル名の行に収まり、下の線を隠さない', async ({ page }) => {
      await open(page, 'ja/components/buttons');
      const code = page.locator('.g-code:has(.g-file)').first();
      await expect(code.getByRole('button', { name: 'コードをコピー' })).toBeVisible();
      // 上の見本の高さが後から決まって動くので、2つの位置は同時に測る
      const [file, button] = await code.locator('.g-file, .g-copy').evaluateAll((all) =>
        all.map((each) => {
          const { top, bottom } = each.getBoundingClientRect();
          return { top, bottom };
        }),
      );
      expect(button?.top).toBeGreaterThanOrEqual(file?.top ?? Infinity);
      expect(button?.bottom).toBeLessThanOrEqual(file?.bottom ?? 0);
    });
  });
});

/** コードの欄は、並んで見えるもの（本文の中では段落、ほかの所では入れ物）と同じ幅 */
async function expectWide(page: Page): Promise<void> {
  const all = page.locator('main .g-code');
  await expect(all.nth(1)).toBeVisible();
  const widths = await all.evaluateAll((codes) =>
    codes.map((code) => {
      const beside = code.parentElement?.querySelector(':scope > p') ?? code.parentElement;
      return [code, beside].map((each) => Math.round(each?.getBoundingClientRect().width ?? 0));
    }),
  );
  expect(widths.map(([code]) => code)).toEqual(widths.map(([, beside]) => beside));
}

['ja/', 'ja/install', 'ja/components/buttons'].forEach((path) => {
  test(`コードの欄は、置いた所の幅いっぱいに広がる（${path}）`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, path);
    await expectWide(page);
  });
});

test('部品の一覧からリンクで移っても、コードの欄は狭くならない', async ({ page }) => {
  // 読み直さずに移るので、一覧のページだけの CSS が残っている
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, 'ja/components/');
  await page.locator('main a[href$="/components/buttons"]').first().click();
  await expect(page).toHaveURL(guideUrl('ja/components/buttons'));
  await expectWide(page);
});
