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
    await expect(status(page)).toHaveText(/^Orders by weekday, \d+ wide, 19 high$/u);
  });

  test('should get small enough, and be left as it was with Escape', async ({ page }) => {
    const was = await cells(page, 'week');
    const from = await middleOf(button(page, 'Resize Orders by weekday'));
    // To its other corner, and not further: Firefox tells of no pointer outside of the window
    const { x, y } = await boxOf(widget(page, 'week'));
    const [left, up] = [x + 2 - from.x, y + 2 - from.y];
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x + left, from.y + up, { steps: 8 });
    await expect.poll(() => cells(page, 'week')).not.toEqual(was);
    await page.keyboard.press('Escape');
    await page.mouse.up();
    await expect.poll(() => cells(page, 'week')).toEqual(was);

    // It has glided back
    await expect.poll(() => middleOf(button(page, 'Resize Orders by weekday'))).toEqual(from);
    await drag(page, from, left, up);
    await expect.poll(() => cells(page, 'week')).not.toEqual(was);
    // Nothing has to be scrolled then
    const content = widget(page, 'week').locator('[data-widget-content]');
    const over = await content.evaluate((el) => el.scrollHeight - el.clientHeight);
    expect(over).toBeLessThanOrEqual(1);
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

  test('should turn a card into the widget over the dashboard, and end where it is let go', async ({
    page,
  }) => {
    const card = await boxOf(button(page, 'Add Notes'));
    const from = await middleOf(button(page, 'Add Notes'));
    const { x, y, height } = await boxOf(widget(page, 'orders'));
    const preview = page.locator('[data-drag-preview]');
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x + 10, from.y + 10, { steps: 3 });
    await expect(preview).toContainText('A few words of your own');
    await page.mouse.move(x + 160, y + height + 120, { steps: 8 });
    await expect(preview).toContainText('Two bags of the house blend');
    await expect(preview).not.toContainText('A few words of your own');
    const wide = await widthOf(page.locator('[data-widget-coming]'));
    await expect.poll(() => widthOf(preview)).toBeCloseTo(wide, 0);
    // Where it is on each picture from now on: never on its way back to the list
    await page.evaluate(() => {
      const seen: number[] = [];
      Object.assign(globalThis, { seen });
      const look = (): void => {
        const box = document.querySelector('[data-drag-preview]')?.getBoundingClientRect();
        if (box === undefined) return;
        seen.push(box.x);
        requestAnimationFrame(look);
      };
      look();
    });
    await page.mouse.up();
    await expect(preview).toHaveCount(0);
    const seen = await page.evaluate(() => {
      const places: unknown = Reflect.get(globalThis, 'seen');
      return Array.isArray(places) ? places.map(Number) : [];
    });
    expect(Math.min(...seen)).toBeGreaterThan(card.x + card.width);
    await expect(widget(page, 'notes')).toBeVisible();
  });

  test('should bring into sight what a press added, and show which one it is', async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 420 });
    await button(page, 'Add Notes').click();
    const notes = widget(page, 'notes');
    await expect(notes).toBeInViewport({ ratio: 0.95 });
    const edge = (id: string): Promise<string> =>
      widget(page, id)
        .locator('[data-widget-content]')
        .evaluate((el) => getComputedStyle(el.parentElement ?? el).borderTopColor);
    const quiet = await edge('week');
    await button(page, 'Add Notes').click();
    await expect(widget(page, 'notes-2')).toBeInViewport({ ratio: 0.95 });
    expect(await edge('notes-2')).not.toBe(quiet);
    await expect.poll(() => edge('notes-2')).toBe(quiet);
  });

  test('should leave some room between two widgets', async ({ page }) => {
    const [orders, week] = [await boxOf(widget(page, 'orders')), await boxOf(widget(page, 'week'))];
    expect(Math.round(week.x - orders.x - orders.width)).toBe(8);
    // Pulled towards the other one as far as it goes
    const { x, y, width } = orders;
    await drag(page, { x: x + width - 4, y: y + 60 }, 7, 0);
    await expect
      .poll(async () => {
        const [a, b] = [await boxOf(widget(page, 'orders')), await boxOf(widget(page, 'week'))];
        const isBelow = b.y >= a.y + a.height + 7;
        return isBelow || b.x - a.x - a.width >= 7;
      })
      .toBe(true);
  });

  test('should open the settings with a press and not with a drag', async ({ page }) => {
    const middle = await middleOf(button(page, 'Edit Orders today'));
    await drag(page, middle, 0, 160);
    await expect(status(page)).toHaveText(/^Orders today, column 1, row 12$/u);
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
    await expect.poll(() => widthOf(list(page))).toBeGreaterThan(before.width + 40);
    const pulled = await widthOf(list(page));
    await edge.focus();
    await page.keyboard.press('ArrowLeft');
    await expect.poll(() => widthOf(list(page))).toBeLessThan(pulled);
    await list(page).getByRole('button', { name: 'Close' }).click();
    await expect(list(page)).toBeHidden();
    const opener = button(page, 'Widgets');
    await expect(opener).toBeFocused();
    await opener.click();
    await expect(list(page)).toBeVisible();
  });

  test('should have its sides on the dots', async ({ page }) => {
    const grid = await boxOf(page.locator('[data-widget-grid]'));
    const step = await page
      .locator('[data-widget-grid]')
      .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').map(Number.parseFloat));
    const [wide = 0] = step;
    const off = async (id: string): Promise<number> => {
      const { x, y, width, height } = await boxOf(widget(page, id).locator('[data-widget-frame]'));
      const dots = [
        (x - grid.x) / (wide + 8),
        (x + width + 8 - grid.x) / (wide + 8),
        (y - grid.y) / 16,
        (y + height + 8 - grid.y) / 16,
      ];
      return Math.max(...dots.map((at) => Math.abs(at - Math.round(at))));
    };
    expect(await off('orders')).toBeLessThan(0.05);
    expect(await off('week')).toBeLessThan(0.05);
  });

  test('should stay at the edge when it is let go beside the dashboard', async ({ page }) => {
    const middle = await middleOf(button(page, 'Edit Orders by weekday'));
    await page.mouse.move(middle.x, middle.y);
    await page.mouse.down();
    await page.mouse.move(middle.x - 100, middle.y + 60, { steps: 5 });
    await page.mouse.move(2, middle.y + 60, { steps: 8 });
    await page.mouse.up();
    await expect(status(page)).toHaveText(/^Orders by weekday, column 1, row 2$/u);
  });

  test('should change places with the one that it is let go over', async ({ page }) => {
    const [from, to] = [await boxOf(widget(page, 'orders')), await boxOf(widget(page, 'week'))];
    const middle = await middleOf(button(page, 'Edit Orders today'));
    await drag(page, middle, to.x - from.x + 100, 0);
    await expect
      .poll(async () => {
        const [orders, week] = [
          await boxOf(widget(page, 'orders')),
          await boxOf(widget(page, 'week')),
        ];
        return orders.x > week.x && Math.abs(week.x - from.x) < 1;
      })
      .toBe(true);
  });

  test('should not go back when it is moved or pulled only a little', async ({ page }) => {
    const was = await cells(page, 'week');
    await drag(page, await middleOf(button(page, 'Edit Orders by weekday')), 0, 7);
    await expect.poll(() => cells(page, 'week')).not.toEqual(was);
    const moved = await cells(page, 'week');
    const { x, y, width } = await boxOf(widget(page, 'week'));
    await drag(page, { x: x + width - 4, y: y + 100 }, 6, 0);
    await expect.poll(() => cells(page, 'week')).not.toEqual(moved);
  });

  test('should have the list and the settings at the sides in a narrow place', async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 900 });
    const [side, grid] = [await boxOf(list(page)), await boxOf(page.locator('[data-widget-grid]'))];
    expect(side.x + side.width).toBeLessThanOrEqual(grid.x + 1);
    await button(page, 'Edit Orders today').click();
    await expect(settings(page)).toBeVisible();
    await expect(list(page)).toBeVisible();
    const { x, width } = await boxOf(settings(page));
    expect(Math.abs(x + width - 800)).toBeLessThan(40);
    // Without the list, all of it is there and nothing is scrolled
    await settings(page).getByRole('button', { name: 'Close' }).click();
    await list(page).getByRole('button', { name: 'Close' }).click();
    const over = await page
      .locator('[data-widget-grid]')
      .evaluate(
        (el) => (el.parentElement?.scrollWidth ?? 0) - (el.parentElement?.clientWidth ?? 0),
      );
    expect(over).toBe(0);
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
