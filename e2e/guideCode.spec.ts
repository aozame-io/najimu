/** ガイドのコードの欄 */
import { devices, expect, test } from '@playwright/test';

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

['ja/', 'ja/install', 'ja/components/buttons'].forEach((path) => {
  test(`コードの欄は、置いた所の幅いっぱいに広がる（${path}）`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, path);
    const codes = await page.locator('main .g-code').evaluateAll((all) =>
      all.map((code) => {
        // 本文の中では段落と、ほかの所では入れ物と同じ
        const beside = code.parentElement?.querySelector(':scope > p') ?? code.parentElement;
        return [code, beside].map((each) => Math.round(each?.getBoundingClientRect().width ?? 0));
      }),
    );
    expect(codes.length).toBeGreaterThan(1);
    expect(codes.map(([code]) => code)).toEqual(codes.map(([, beside]) => beside));
  });
});
