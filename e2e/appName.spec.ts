/** アプリの名前: ページの欄を細くしても1行のままで、閉じたらバーの中に移ること。 */
import { expect, test, type Page } from '@playwright/test';

import { boxOf, drag, middleOf, openStory } from './browserParts';

const NAME = 'Our files';
const edgeOf = (page: Page) => page.getByRole('separator', { name: 'Resize Menu' });

test.use({ viewport: { width: 1000, height: 500 } });
test.beforeEach(async ({ page }) => {
  await openStory(page, 'examples-file-storage--uploading');
});

test('should keep the name on one line in narrow pages', async ({ page }) => {
  const name = page.locator('.najimu-side-name, [class*="side-name"]');
  await name.evaluate((el) => {
    el.textContent = 'The files of the whole team';
  });
  const before = await boxOf(name);
  await drag(page, await middleOf(edgeOf(page)), -40, 0);
  await expect
    .poll(async () => {
      const { width } = await boxOf(name);
      return width;
    })
    .toBeLessThan(before.width);
  const after = await boxOf(name);
  expect(after.height).toBe(before.height);
});

test('should keep the bar at the top, with the name in it, once the pages are closed', async ({
  page,
}) => {
  await drag(page, await middleOf(edgeOf(page)), -200, 0);
  await expect(page.getByRole('link', { name: 'My files' })).toBeHidden();
  const shown = page.getByText(NAME).filter({ visible: true });
  await expect(shown).toHaveCount(1);
  const [bar, name] = await Promise.all([boxOf(page.getByRole('banner')), boxOf(shown)]);
  expect(bar.y).toBe(0);
  expect(name.y).toBeLessThan(48);
});
