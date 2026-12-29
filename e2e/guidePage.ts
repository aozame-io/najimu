import { expect, type Page } from '@playwright/test';

import { guideUrl } from './guide';

/** ガイドのページを開き、画面が動き出すまで待つ */
export async function open(page: Page, path: string): Promise<void> {
  await page.goto(guideUrl(path));
  // 明暗のボタンの名前は、画面が動き出すと決まる
  await expect(
    page.getByRole('button', { name: /dark theme|ダークモード|light theme|ライトモード/iu }),
  ).toBeVisible();
}
