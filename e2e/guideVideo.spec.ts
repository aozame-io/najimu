/** ガイドのトップの説明動画（apps/site/guide/home.tsx）。 */
import { expect, test } from '@playwright/test';

import { guideUrl } from './guide';
import { open } from './guidePage';

/** 言語はアドレスで決まる。来た人の言語で移る仕組みに、試験が巻き込まれないようにする */
test.use({ locale: 'en-US' });

test('説明動画は、押すまで読み込まない。押すと始まる', async ({ page, browserName }) => {
  const asked: string[] = [];
  page.on('request', (request) => {
    if (request.url().endsWith('.mp4')) asked.push(request.url());
  });
  await open(page, 'ja/');
  const video = page.getByLabel('Najimu の紹介動画');
  await video.scrollIntoViewIfNeeded();
  await expect(video).toHaveJSProperty('controls', true);
  await expect(video).toHaveJSProperty('paused', true);
  await expect(video).toHaveJSProperty('preload', 'none');
  await expect(video).toHaveJSProperty('readyState', 0);
  // Playwright の WebKit は、素の <video preload="none"> でも、使わないのにファイルを頼む
  if (browserName !== 'webkit') expect(asked).toEqual([]);
  // 下の再生ボタンだけでなく、真ん中を押しても始まる
  await video.click();
  await expect(video).toHaveJSProperty('paused', false);
  expect(asked[0]).toBe(guideUrl('video/about-ja.mp4'));
});

test('話す言葉の動画が無い言語のトップには、出さない', async ({ page }) => {
  await open(page, '');
  await expect(page.locator('video')).toHaveCount(0);
});
