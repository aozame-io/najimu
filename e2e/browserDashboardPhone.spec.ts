/** 自由に組むダッシュボードを、スマホの幅で見る。中身の高さとはみ出しは、本物のブラウザーでないと分からない。 */
import { expect, type Locator, type Page, test } from '@playwright/test';

import { boxOf, button, openStory } from './browserParts';

const widget = (page: Page, id: string): Locator => page.locator(`[data-widget="${id}"]`);

test('a dashboard on a phone should have the list closed until it is opened', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await openStory(page, 'components-widgetdashboard--editing');
  await expect(widget(page, 'orders')).toBeVisible();
  const list = page.getByRole('complementary', { name: 'Widgets' });
  await expect(list).toBeHidden();
  const over = await page
    .locator('[data-widget-grid]')
    .evaluate((el) => (el.parentElement?.scrollWidth ?? 0) - (el.parentElement?.clientWidth ?? 0));
  expect(over).toBe(0);
  await button(page, 'Widgets').click();
  await expect(list).toBeVisible();
  // Over the dashboard, with room for its cards and the search
  const { width } = await boxOf(list);
  expect(width).toBeGreaterThan(300);
  const before = await page.locator('[data-widget]').count();
  const card = await boxOf(list.locator('[data-drag-item]').first());
  await page.mouse.move(card.x + 40, card.y + 20);
  await page.mouse.down();
  // Straight down, to where the list was
  await page.mouse.move(card.x + 60, card.y + 200, { steps: 8 });
  await expect(page.locator('[data-widget-coming]')).toBeVisible();
  await page.mouse.up();
  await expect(page.locator('[data-widget]')).toHaveCount(before + 1);
  await expect(list).toBeHidden();
});

test('what is added beside the open list should go as far to the end as without the list', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1300, height: 900 });
  await openStory(page, 'components-widgetdashboard--editing');
  const columns = (): Promise<string> =>
    page
      .locator('[data-widget-grid]')
      .evaluate((el) =>
        String(el.closest<HTMLElement>('[role="group"]')?.style.getPropertyValue('--columns')),
      );
  const beside = await columns();
  await button(page, 'Widgets').click();
  await expect(page.getByRole('complementary', { name: 'Widgets' })).toBeHidden();
  expect(await columns()).toBe(beside);
});

test('a widget on a phone should be as high as what is in it, up to the most it can be', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await openStory(page, 'components-widgetdashboard--long-lists');
  const content = (id: string): Locator => widget(page, id).locator('[data-widget-content]');
  const cutOff = (id: string): Promise<number> =>
    content(id).evaluate((el) => el.scrollHeight - el.clientHeight);
  /** `7 / span 11` is 11. */
  const rows = (id: string): Promise<number> =>
    widget(page, id).evaluate((el) =>
      el instanceof HTMLElement ? Number(el.style.gridRow.split(' ').at(-1)) : 0,
    );
  await expect.poll(() => cutOff('latest')).toBeLessThanOrEqual(2);
  const before = await rows('latest');
  expect(before).toBeGreaterThan(11);
  // It has a `maxSize`, and a chart takes the room that it was given
  expect(await rows('short')).toBe(14);
  expect(await cutOff('short')).toBeGreaterThan(2);
  expect(await rows('week')).toBe(11);
  // More comes in later, and goes again, without the dashboard being told
  await content('latest').evaluate((el) => {
    const body = el.querySelector('tbody');
    [1, 2, 3].forEach(() => body?.append(body.children[0]?.cloneNode(true) ?? ''));
  });
  await expect.poll(() => rows('latest')).toBeGreaterThan(before);
  expect(await cutOff('latest')).toBeLessThanOrEqual(2);
  await content('latest').evaluate((el) =>
    [1, 2, 3].forEach(() => el.querySelector('tbody')?.lastElementChild?.remove()),
  );
  await expect.poll(() => rows('latest')).toBe(before);
  // Two beside each other do not lie over the next one, on a tablet
  await page.setViewportSize({ width: 600, height: 900 });
  await expect.poll(() => cutOff('latest')).toBeLessThanOrEqual(2);
  const [latest, short] = [await boxOf(widget(page, 'latest')), await boxOf(widget(page, 'short'))];
  expect(short.y).toBeGreaterThanOrEqual(latest.y + latest.height);
  // With the room for it, the sizes are the ones that were arranged
  await page.setViewportSize({ width: 1300, height: 900 });
  await expect.poll(() => rows('latest')).toBe(11);
  // But the one that `grows` is higher, and what is below it makes way
  await expect.poll(() => rows('short')).toBe(14);
  await expect(widget(page, 'orders')).toHaveCSS('grid-row-start', '26');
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
