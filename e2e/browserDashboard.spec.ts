/** 自由に組むダッシュボードを、本物のマウスとキーで動かす。引っ張る・置く・欄の幅は、見本の play では分からない。 */
import { expect, type Locator, type Page, test } from '@playwright/test';

import { boxOf, button, drag, middleOf, openStory } from './browserParts';

const EDITING = 'components-widgetdashboard--editing';
const widget = (page: Page, id: string): Locator => page.locator(`[data-widget="${id}"]`);
const status = (page: Page): Locator => page.getByRole('status').first();
const list = (page: Page): Locator => page.getByRole('complementary', { name: 'Widgets' });
const settings = (page: Page): Locator => page.getByRole('complementary', { name: 'Edit widget' });
const widthOf = async (el: Locator): Promise<number> => {
  const { width } = await boxOf(el);
  return width;
};
/** Where a widget is: `5 / span 9`, `1 / span 7`. */
const cells = (page: Page, id: string): Promise<string[]> =>
  widget(page, id).evaluate((el) => {
    if (!(el instanceof HTMLElement)) return [];
    return [el.style.gridColumn, el.style.gridRow];
  });

test.describe('a dashboard to put together', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 900 });
    await openStory(page, EDITING);
  });

  test('should follow the pointer when the corner is pulled, with the chart in it', async ({
    page,
  }) => {
    const frame = widget(page, 'week').locator('[data-widget-frame]');
    const before = await boxOf(frame);
    const plot = await boxOf(frame.locator('figure'));
    const from = await middleOf(button(page, 'Resize Orders by weekday'));
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x - 87, from.y + 53, { steps: 8 });
    // To the pixel, and not only to the next cell
    const pulled = await boxOf(frame);
    expect(Math.abs(pulled.width - (before.width - 87))).toBeLessThan(2);
    expect(Math.abs(pulled.height - (before.height + 53))).toBeLessThan(2);
    const { height } = await boxOf(frame.locator('figure'));
    expect(height).toBeGreaterThan(plot.height + 40);
    await page.mouse.up();
    await expect(status(page)).toHaveText(/^Orders by weekday, \d+ wide, 8 high$/u);
  });

  test('should get small enough, and be left as it was with Escape', async ({ page }) => {
    const was = await cells(page, 'week');
    const from = await middleOf(button(page, 'Resize Orders by weekday'));
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x - 900, from.y - 600, { steps: 8 });
    await expect.poll(() => cells(page, 'week')).toEqual(['5 / span 2', '1 / span 2']);
    await page.keyboard.press('Escape');
    await page.mouse.up();
    await expect.poll(() => cells(page, 'week')).toEqual(was);
  });

  test('should take a card from the list to where it is let go', async ({ page }) => {
    const orders = await boxOf(widget(page, 'orders'));
    const from = await middleOf(button(page, 'Add Notes'));
    const card = await boxOf(button(page, 'Add Notes'));
    const to = { x: orders.x + 5 + (from.x - card.x), y: orders.y + orders.height + 60 };
    await drag(page, from, to.x - from.x, to.y - from.y);
    await expect(widget(page, 'notes')).toBeVisible();
    await expect(status(page)).toHaveText(/^Notes, column 1, row \d+$/u);
    // It was dragged and not pressed: it is there once
    await expect(widget(page, 'notes-2')).toHaveCount(0);
  });

  test('should open the settings with a press and not with a drag', async ({ page }) => {
    const middle = await middleOf(button(page, 'Edit Orders today'));
    await drag(page, middle, 0, 160);
    await expect(status(page)).toHaveText(/^Orders today, column 1, row [4-7]$/u);
    await expect(settings(page)).toHaveCount(0);
    await button(page, 'Edit Orders by weekday').click();
    await expect(settings(page)).toBeVisible();
    await settings(page).getByRole('textbox', { name: 'Title' }).fill('This week');
    await expect(button(page, 'Edit This week')).toBeVisible();
  });

  test('should let the panels be made wider, and closed', async ({ page }) => {
    const before = await boxOf(list(page));
    const edge = list(page).getByRole('separator');
    await drag(page, await middleOf(edge), 60, 0);
    await expect.poll(() => widthOf(list(page))).toBeCloseTo(before.width + 60, -1);
    await edge.focus();
    await page.keyboard.press('ArrowLeft');
    await expect.poll(() => widthOf(list(page))).toBeLessThan(before.width + 60);
    await list(page).getByRole('button', { name: 'Close' }).click();
    await expect(list(page)).toBeHidden();
    const opener = button(page, 'Widgets');
    await expect(opener).toBeFocused();
    await opener.click();
    await expect(list(page)).toBeVisible();
  });

  test('should close the list while the settings need its room', async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 900 });
    await expect(list(page)).toBeVisible();
    await button(page, 'Edit Orders today').click();
    await expect(settings(page)).toBeVisible();
    await expect(list(page)).toBeHidden();
    await settings(page).getByRole('button', { name: 'Close' }).click();
    await expect(list(page)).toBeVisible();
    // With room for both, both are there
    await page.setViewportSize({ width: 1900, height: 900 });
    await button(page, 'Edit Orders today').click();
    await expect(settings(page)).toBeVisible();
    await expect(list(page)).toBeVisible();
  });
});

test('a dashboard on a phone should show one widget below the other, and give them back their places', async ({
  page,
}) => {
  await openStory(page, 'components-widgetdashboard--default');
  await page.setViewportSize({ width: 1300, height: 900 });
  const [orders, week] = [widget(page, 'orders'), widget(page, 'week')];
  const isBeside = async (): Promise<boolean> => {
    const [first, second] = [await boxOf(orders), await boxOf(week)];
    return second.x > first.x;
  };
  await expect.poll(isBeside).toBe(true);
  await page.setViewportSize({ width: 390, height: 800 });
  await expect.poll(isBeside).toBe(false);
  await page.setViewportSize({ width: 1300, height: 900 });
  await expect.poll(isBeside).toBe(true);
});
