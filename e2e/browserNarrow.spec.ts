/**
 * 狭い所で、お知らせと設定の行のボタンが、文字を細く押しつぶさないか。
 * 折り返すかどうかは、中身の幅の決め方（割合の min-width を持つ中身）で決まるので、3 つのブラウザーで見る。
 */
import { expect, test, type Locator } from '@playwright/test';

import { boxOf, button, openStory } from './browserParts';

/** Whether the one starts below the end of the other. */
const isBelow = async (one: Locator, other: Locator): Promise<boolean> => {
  const [low, high] = [await boxOf(one), await boxOf(other)];
  return low.y >= high.y + high.height;
};

[320, 390].forEach((width) => {
  test.describe(`in a window of ${String(width)}px`, () => {
    test.use({ viewport: { width, height: 700 } });

    test('the button of a notice goes below the text, and the one that closes it stays', async ({
      page,
    }) => {
      await openStory(page, 'components-notice--title-and-action');
      const text = page.getByText('The app then opens');
      const title = page.getByText('Take it with you');
      const action = button(page, 'See how to install it');
      const close = button(page, 'Close');
      expect(await isBelow(action, title)).toBe(true);
      const [words, pressed, closing] = [
        await boxOf(text),
        await boxOf(action),
        await boxOf(close),
      ];
      // Below the last line, which is the end of the element with the text
      expect(pressed.y).toBeGreaterThanOrEqual(words.y + words.height);
      expect(words.width).toBeGreaterThan(width / 2);
      expect(closing.x).toBeGreaterThanOrEqual(words.x + words.width);
      expect(closing.y).toBeLessThan(words.y + 24);
    });

    test('a short button stays beside a short text', async ({ page }) => {
      await openStory(page, 'components-notice--with-action');
      const notice = page.locator('[data-notice]');
      // Makes the sentence short enough for one line with the button
      await notice.getByText('The page is out of date.').evaluate((el) => {
        el.textContent = 'Out of date';
      });
      const [words, pressed] = [
        await boxOf(notice.getByText('Out of date')),
        await boxOf(button(page, 'Reload')),
      ];
      expect(pressed.x).toBeGreaterThanOrEqual(words.x + words.width);
    });
  });
});

test.describe('the row of a setting in a window of 390px', () => {
  test.use({ viewport: { width: 390, height: 700 } });

  test('keeps a short button beside a long description', async ({ page }) => {
    await openStory(page, 'components-settingrow--rows');
    const description = page.getByText('Changed 3 months ago.');
    await description.evaluate((el) => {
      el.textContent = 'Makes a file of all that you wrote down, for a spreadsheet';
    });
    const row = page.getByText('Makes a file of all');
    const change = button(page, 'Change…');
    // As wide as `CSV にする`, the button that went below
    await change.evaluate((el: HTMLElement) => {
      el.style.width = '125px';
    });
    const [words, pressed] = [await boxOf(row), await boxOf(change)];
    expect(pressed.x).toBeGreaterThanOrEqual(words.x + words.width);
    expect(words.width).toBeGreaterThanOrEqual(128);
  });
});
