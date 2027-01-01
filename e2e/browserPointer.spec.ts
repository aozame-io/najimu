/** ページの上に開くもの、ドラッグ、スクロール。 */
import { expect, test } from '@playwright/test';

import { boxOf, button, drag, middleOf, openStory } from './browserParts';

test.describe('what opens over the page', () => {
  (
    [
      ['a popover', 'components-popover--default', 'Size…'],
      ['the emoji', 'components-emojipicker--in-a-chat-field', 'Emoji'],
      ['a calendar', 'components-datepicker--default', 'Open the calendar'],
      ['the times', 'components-timerangepicker--default', /^Time range: /u],
    ] as const
  ).forEach(([what, story, name]) => {
    test(`should be seen whole and close with Escape and with a press beside it: ${what}`, async ({
      page,
    }) => {
      await openStory(page, story);
      const opener = page.getByRole('button', { name });
      const opened = page.getByRole('dialog');
      await opener.click();
      await expect(opened).toBeInViewport({ ratio: 1 });
      await page.keyboard.press('Escape');
      await expect(opened).toBeHidden();
      await expect(opener).toBeFocused();
      await opener.click();
      await expect(opened).toBeInViewport({ ratio: 1 });
      await page.mouse.click(1270, 710);
      await expect(opened).toBeHidden();
    });
  });

  // Safari goes on from where the press was: from an icon in the button it would pass the panel by. Not for
  // a calendar or the emoji, which take the focus themselves
  (
    [
      ['the icon of a button', 'components-popover--open', 'Size'],
      ['the words of a button', 'components-timerangepicker--default', /^Time range: /u],
    ] as const
  ).forEach(([what, story, name]) => {
    test(`should go into the panel with Tab after a press on ${what}`, async ({ page }) => {
      await openStory(page, story);
      const opened = page.getByRole('dialog');
      // One of the stories has opened it already
      await page.keyboard.press('Escape');
      await expect(opened).toBeHidden();
      await page.getByRole('button', { name }).click();
      await expect(opened).toBeInViewport({ ratio: 1 });
      await page.keyboard.press('Tab');
      await expect(opened.locator(':focus')).toHaveCount(1);
    });
  });

  test('should close the commands with a tap beside them, not with marking the text of the field', async ({
    page,
  }) => {
    await openStory(page, 'components-commandpalette--default');
    const opener = button(page, 'Commands…');
    const palette = page.getByRole('dialog');
    await opener.click();
    const field = palette.getByRole('combobox');
    await field.fill('night');
    const { x } = await boxOf(palette);
    const middle = await middleOf(field);
    await drag(page, middle, x / 2 - middle.x, 0);
    await expect(palette).toBeVisible();
    await page.mouse.click(x / 2, middle.y);
    await expect(palette).toBeHidden();
    await expect(opener).toBeFocused();
    // The next one begins with all there is
    await opener.click();
    await expect(field).toHaveValue('');
  });

  test('should keep the focus in a drawer, and the page behind it still', async ({ page }) => {
    await openStory(page, 'components-drawer--side');
    await page.evaluate(() => {
      document.body.style.minHeight = '3000px';
    });
    await button(page, 'Pages').click();
    const drawer = page.getByRole('dialog');
    await expect(drawer).toBeVisible();
    await page.mouse.move(1200, 600);
    await page.mouse.wheel(0, 500);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Shift+Tab');
    expect(await drawer.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    await expect(button(page, 'Pages')).toBeFocused();
  });
});

test.describe('dragging', () => {
  test('should choose a color on the plane', async ({ page }) => {
    await openStory(page, 'components-colorgroup--plane-and-hue');
    const saturation = page.getByRole('slider', { name: 'Saturation' });
    const brightness = page.getByRole('slider', { name: 'Brightness' });
    // The narrowest group around both is the plane
    const plane = await boxOf(page.getByRole('group').filter({ has: saturation }).last());
    const from = { x: plane.x + 20, y: plane.y + 20 };
    await drag(page, from, plane.width / 2 - 20, plane.height / 2 - 20);
    await expect(saturation).toHaveValue(/^(?:49|5[01])$/u);
    await expect(brightness).toHaveValue(/^(?:49|5[01])$/u);
  });

  test('should move the line of a splitter', async ({ page }) => {
    await openStory(page, 'components-splitter--default');
    const line = page.getByRole('separator', { name: 'Files' });
    const from = await middleOf(line);
    await drag(page, from, 80, 0);
    // It goes in steps
    await expect
      .poll(async () => {
        const { x } = await middleOf(line);
        return Math.abs(x - from.x - 80);
      })
      .toBeLessThan(12);
  });

  test('should carry a card to another column', async ({ page }) => {
    await openStory(page, 'components-board--default');
    const from = await middleOf(button(page, 'Move Water the plants'));
    const to = await middleOf(button(page, 'Move Send the invoice'));
    await drag(page, from, to.x - from.x, to.y - from.y + 4);
    await expect(page.getByRole('group', { name: 'Doing' })).toContainText('Water the plants');
    await expect(page.getByRole('group', { name: 'To do' })).not.toContainText('Water the plants');
  });

  test('should draw a line with a pen', async ({ page }) => {
    await openStory(page, 'components-drawarea--default');
    await button(page, 'Pen').click();
    const area = page.getByRole('application');
    const { x, y } = await boxOf(area);
    const drawn = page.getByRole('group', { name: 'Photo of the hills' }).locator('svg path');
    const before = await drawn.count();
    await drag(page, { x: x + 40, y: y + 40 }, 120, 60);
    await expect.poll(() => drawn.count()).toBeGreaterThan(before);
  });
});

test.describe('scrolling', () => {
  test('should keep the titles of a sheet in sight', async ({ page }) => {
    await openStory(page, 'components-sheetview--default');
    const grid = page.getByRole('grid', { name: 'Numbers' });
    const { x, y, width, height } = await boxOf(grid);
    const title = page.getByRole('columnheader', { name: '× 1', exact: true });
    const row = page.getByRole('rowheader').first();
    await page.mouse.move(x + Math.min(width, 1000) / 2, y + Math.min(height, 400) / 2);
    const { y: top } = await boxOf(title);
    await page.mouse.wheel(0, 400);
    const cell = page.getByRole('gridcell', { name: 'Item 1', exact: true });
    await expect(cell).not.toBeInViewport();
    const after = await boxOf(title);
    expect(after.y).toBeCloseTo(top, 0);
    const { x: left } = await boxOf(row);
    await page.mouse.wheel(300, 0);
    await expect(title).not.toBeInViewport({ ratio: 1 });
    const now = page.getByRole('rowheader').last();
    const moved = await boxOf(now);
    expect(moved.x).toBeCloseTo(left, 0);
  });

  test('should bring a slide of a carousel to its place', async ({ page }) => {
    await openStory(page, 'components-carousel--default');
    const slide = page.getByRole('group', { name: '2 of 3' });
    await expect(slide).not.toBeInViewport({ ratio: 0.99 });
    await button(page, 'Previous').click();
    await expect(slide).toBeInViewport({ ratio: 0.99 });
  });
});
