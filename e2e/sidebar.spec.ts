/** サイドバー: 縁のドラッグ、ページと一緒に流れないこと、検索のあとの位置、狭い窓と端末ごとの置き方。 */
import { devices, expect, test, type Locator, type Page } from '@playwright/test';

import { boxOf, drag, middleOf, openStory } from './browserParts';

const STORY = 'components-sidebar--in-an-app';

const edgeOf = (page: Page): Locator => page.getByRole('separator', { name: 'Resize Menu' });
const listOf = (page: Page): Locator => page.getByRole('navigation', { name: 'Pages' });
/** Drawn a moment after the pointer moved: after a drag, wait for it with `expect.poll`. */
const widthOf = async (page: Page): Promise<number> =>
  Number(await edgeOf(page).getAttribute('aria-valuenow'));
/** The page gets longer than the window. */
const makeLong = async (page: Page): Promise<void> => {
  await page.getByRole('main').evaluate((el) => {
    el.style.height = '4000px';
  });
};

test.describe('the sidebar of an app', () => {
  test.use({ viewport: { width: 1200, height: 480 } });
  test.beforeEach(async ({ page }) => {
    await openStory(page, STORY);
  });

  test('should change its width where its edge is dragged', async ({ page }) => {
    const before = await widthOf(page);
    await drag(page, await middleOf(edgeOf(page)), 60, 0);
    await expect.poll(async () => Math.abs((await widthOf(page)) - before - 60)).toBeLessThan(8);
  });

  test('should close at the edge of the window, and come back as wide as it was', async ({
    page,
  }) => {
    const before = await widthOf(page);
    await drag(page, await middleOf(edgeOf(page)), -before, 0);
    await expect(listOf(page)).toBeHidden();
    await expect.poll(() => widthOf(page)).toBe(0);
    await page.reload();
    await expect(page.getByRole('main')).toBeVisible();
    await expect(listOf(page)).toBeHidden();
    await page.getByRole('button', { name: 'Menu', expanded: false }).click();
    await expect(listOf(page)).toBeVisible();
    await expect.poll(() => widthOf(page)).toBe(before);
  });

  test('should come back when it is dragged out of the edge', async ({ page }) => {
    await edgeOf(page).press('Home');
    await expect(listOf(page)).toBeHidden();
    await drag(page, await middleOf(edgeOf(page)), 300, 0);
    await expect(listOf(page)).toBeVisible();
    await expect.poll(() => widthOf(page)).toBeGreaterThan(250);
  });

  test('should not move the page when its edge is pressed', async ({ page }) => {
    await makeLong(page);
    const { x } = await middleOf(edgeOf(page));
    await page.mouse.click(x, 300);
    expect(await page.evaluate(() => scrollY)).toBe(0);
  });

  test('should stay in the window while the page scrolls', async ({ page }) => {
    await makeLong(page);
    await page.evaluate(() => {
      scrollTo(0, 2000);
    });
    await expect(page.getByRole('searchbox', { name: 'Find a page' })).toBeInViewport();
    await expect(page.getByText('Signed in as Mia').first()).toBeInViewport({ ratio: 1 });
  });

  test('should be where it was after a search, which its key leads to', async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 360 });
    const list = page.locator('[data-nav-scroll]:has(> nav)').first();
    await list.evaluate((el) => {
      el.scrollTop = 100;
    });
    const place = await list.evaluate((el) => el.scrollTop);
    expect(place).toBeGreaterThan(30);
    await page.getByRole('main').click();
    await page.keyboard.press('/');
    const field = page.getByRole('searchbox', { name: 'Find a page' });
    await expect(field).toBeFocused();
    await page.keyboard.type('settings');
    await expect(listOf(page).getByRole('link')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(field).toHaveValue('');
    await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBe(place);
  });

  test('should show the buttons of a row to a mouse that is over it', async ({ page }) => {
    await listOf(page).getByRole('button', { name: 'Products' }).click();
    const row = listOf(page).getByRole('link', { name: /^Cups/u });
    const more = listOf(page).locator('summary').nth(1);
    await expect(more).toHaveCSS('cursor', 'pointer');
    const widthOfRow = async (): Promise<number> => {
      const { width } = await boxOf(row);
      return width;
    };
    const wide = await widthOfRow();
    await row.hover();
    await expect.poll(widthOfRow).toBeLessThan(wide);
    await more.click();
    await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeVisible();
    await expect(page).not.toHaveURL(/#cups/u);
  });

  test('should stay at the side of a narrow window of a computer', async ({ page }) => {
    await page.setViewportSize({ width: 500, height: 480 });
    await expect(listOf(page)).toBeVisible();
    const main = await boxOf(page.getByRole('main'));
    const edge = await boxOf(edgeOf(page));
    expect(main.x).toBeGreaterThanOrEqual(edge.x);
    expect(main.width).toBeGreaterThanOrEqual(160);
  });
});

test.describe('the sidebar of an app on a phone', () => {
  const { viewport, userAgent, hasTouch } = devices['iPhone 13'];
  test.use({ viewport, userAgent, hasTouch });

  test('should be a drawer that fills the height, behind a button', async ({ page }) => {
    await openStory(page, STORY);
    await expect(listOf(page)).toBeHidden();
    await page.getByRole('button', { name: 'Menu' }).click();
    const drawer = page.getByRole('dialog', { name: 'Menu' });
    await expect(drawer.getByRole('link', { name: 'Overview' })).toBeVisible();
    await expect(drawer.getByText('Signed in as Mia')).toBeInViewport({ ratio: 1 });
  });
});
