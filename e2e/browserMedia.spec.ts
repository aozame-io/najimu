/** 動画、小窓、カメラ。 */
import { expect, test } from '@playwright/test';

import { boxOf, button, drag, middleOf, openStory } from './browserParts';

test.describe('a video', () => {
  test('should play, and go to where the line is pressed', async ({ page }) => {
    // A story without a play: the one of the default goes on and back at once, and the first video that a
    // Chrome opens then never gets its picture, also without any part of Najimu
    await openStory(page, 'components-video--captions');
    const video = page.locator('video');
    const time = (): Promise<number> => video.evaluate((el: HTMLVideoElement) => el.currentTime);
    await button(page, 'Play').click();
    await expect.poll(time).toBeGreaterThan(0.2);
    await button(page, 'Pause').click();
    expect(await video.evaluate((el: HTMLVideoElement) => el.paused)).toBe(true);
    const line = await boxOf(page.getByRole('slider', { name: 'Seek' }));
    await page.mouse.click(line.x + line.width * 0.75, line.y + line.height / 2);
    const length = await video.evaluate((el: HTMLVideoElement) => el.duration);
    await expect.poll(async () => Math.abs((await time()) / length - 0.75)).toBeLessThan(0.05);
  });

  test('should hide its bar while it plays, and give it back to the mouse and the keyboard', async ({
    page,
  }) => {
    await openStory(page, 'components-video--captions');
    const player = page.getByRole('region', { name: 'A square on its way' });
    const bar = player.locator('[class*="bar"]').first();
    await expect(bar).toHaveCSS('opacity', '1');
    // It is over in 8 seconds
    await page.locator('video').evaluate((el: HTMLVideoElement) => {
      el.loop = true;
    });
    const box = await boxOf(page.locator('video'));
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 4);
    await expect(bar).toHaveCSS('opacity', '0', { timeout: 10_000 });
    await page.mouse.move(box.x + 20, box.y + 20);
    await expect(bar).toHaveCSS('opacity', '1');
    // Beside the player it goes at once
    await page.mouse.move(box.x + box.width / 2, box.y + box.height + 200);
    await expect(bar).toHaveCSS('opacity', '0', { timeout: 1000 });
    await page.keyboard.press('k');
    await expect(bar).toHaveCSS('opacity', '1');
    await expect(page.locator('video')).toHaveJSProperty('paused', true);
  });

  test.describe('with a finger', () => {
    test.use({ hasTouch: true });
    test('should show and hide its bar with a tap, and pause with the large button', async ({
      page,
    }) => {
      await openStory(page, 'components-video--captions');
      const video = page.locator('video');
      await video.evaluate((el: HTMLVideoElement) => {
        el.loop = true;
      });
      const bar = page.locator('section [class*="bar"]').first();
      const box = await boxOf(video);
      const corner = [box.x + 30, box.y + 30] as const;
      const big = page.locator('section [class*="big"]');
      const middle = await middleOf(big);
      await page.touchscreen.tap(middle.x, middle.y);
      await expect(video).toHaveJSProperty('paused', false);
      await expect(big).toBeVisible();
      // Apart in time: two fast taps go back
      await page.waitForTimeout(600);
      await page.touchscreen.tap(...corner);
      await expect(bar).toHaveCSS('opacity', '0');
      await expect(video).toHaveJSProperty('paused', false);
      await page.waitForTimeout(600);
      await page.touchscreen.tap(...corner);
      await expect(bar).toHaveCSS('opacity', '1');
      await expect(video).toHaveJSProperty('paused', false);
      await page.touchscreen.tap(middle.x, middle.y);
      await expect(video).toHaveJSProperty('paused', true);
    });
  });

  test('should lie on its place, and in the corner once that is out of sight', async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 600 });
    await openStory(page, 'components-stagelayout--small-window');
    await page.evaluate(() => window.scrollTo(0, 0));
    const player = page.getByRole('region', { name: 'The square', exact: true });
    const edge = page.getByRole('separator', { name: 'Resize The square' });
    await expect(edge).toBeHidden();
    // The place of the player is under it
    const slot = page.locator('[class*="is-anchor"]');
    const [under, over] = [await boxOf(slot), await boxOf(player)];
    (['x', 'y', 'width', 'height'] as const).forEach((side) => {
      expect(over[side], side).toBeCloseTo(under[side], 0);
    });
    await page.evaluate(() => window.scrollTo(0, 10_000));
    await expect(edge).toBeVisible();
    await expect(player).toBeInViewport({ ratio: 1 });
    const before = await boxOf(player);
    const from = await middleOf(edge);
    await drag(page, from, before.x > 400 ? -80 : 80, 0);
    await expect
      .poll(async () => {
        const { width } = await boxOf(player);
        return width;
      })
      .toBeGreaterThan(before.width + 40);
  });
});

test('should show the picture of the camera, and stop the camera when it is closed', async ({
  page,
  browserName,
}) => {
  test.skip(browserName === 'webkit', 'Playwright の WebKit には、試験用のカメラが無い');
  await openStory(page, 'components-avatarupload--camera');
  await page.evaluate(() => {
    const { mediaDevices } = navigator;
    const ask = mediaDevices.getUserMedia.bind(mediaDevices);
    mediaDevices.getUserMedia = async (wanted) => {
      const stream = await ask(wanted);
      Reflect.set(globalThis, 'given', stream);
      return stream;
    };
  });
  await button(page, 'Take a photo').click();
  const video = page.getByRole('dialog').locator('video');
  await expect
    .poll(() => video.evaluate((el: HTMLVideoElement) => el.videoWidth > 0 && el.currentTime > 0))
    .toBe(true);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  const states = await page.evaluate(() => {
    const given: unknown = Reflect.get(globalThis, 'given');
    return given instanceof MediaStream ? given.getTracks().map((track) => track.readyState) : [];
  });
  expect(states).toEqual(['ended']);
});
