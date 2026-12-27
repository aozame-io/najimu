/**
 * 欄の下に開く一覧から、マウスと指で選ぶ。一覧の下にあるものを、選んだあとに押せること。
 * Playwright の click は、上に何か重なっていて届かないときに落ちる。
 */
import { expect, test, type Locator, type Page } from '@playwright/test';

import { button, settled } from './browserParts';
import { FRAMEWORKS, storyUrl } from './catalogs';

const row = (page: Page, id: string): Locator =>
  page.locator(`[popover]:popover-open [data-item="${id}"]`);
/** It has no name of its own: the arrow keys do the same. */
const arrow = (page: Page, id: string): Locator => row(page, id).locator('[data-arrow]');

FRAMEWORKS.forEach((framework) => {
  const open = async (page: Page, story: string): Promise<void> => {
    await page.goto(storyUrl(framework, story));
    await settled(page);
  };

  test.describe(`choosing in ${framework}`, () => {
    test('the arrow of a tree opens and closes, and chooses nothing', async ({ page }) => {
      await open(page, 'components-treeselect--default');
      const field = page.getByRole('combobox', { name: 'Move to' });
      await field.click();
      await arrow(page, 'docs').click();
      await expect(row(page, 'install')).toBeHidden();
      await expect(row(page, 'docs')).toBeVisible();
      await arrow(page, 'docs').click();
      await expect(row(page, 'install')).toBeVisible();
      await expect(field).toHaveText('Install');
    });

    test('the arrow of the department above leaves a person where they are', async ({ page }) => {
      await page.setViewportSize({ width: 1180, height: 800 });
      await open(page, 'components-orgeditor--own-actions');
      await page.getByRole('treeitem', { name: 'Finance' }).click();
      await page.getByTitle('Actions: Finance').click();
      await page.getByRole('menuitem', { name: 'Edit department' }).click();
      const field = page.getByRole('dialog').getByRole('combobox', { name: 'Inside' });
      await field.click();
      await arrow(page, 'harbor').click();
      await expect(row(page, 'sales')).toBeVisible();
      await row(page, 'sales').click();
      await expect(field).toHaveText('Sales');
      // Open again, the way to it shows. The arrow of what it is in must not take it away
      await field.click();
      await arrow(page, 'harbor').click();
      await expect(row(page, 'sales')).toBeHidden();
      await expect(field).toHaveText('Sales');
    });

    test('what is below the list of a dialog can be pressed after a choice', async ({ page }) => {
      await page.setViewportSize({ width: 1180, height: 800 });
      await open(page, 'components-orgeditor--own-actions');
      await button(page, 'Add people').click();
      const dialog = page.getByRole('dialog', { name: 'Add people' });
      await dialog.getByRole('combobox', { name: 'People' }).click();
      await page.keyboard.type('Dai');
      await page.getByRole('option', { name: /^Dai Nguyen/u }).click();
      await dialog.getByRole('button', { name: 'Add', exact: true }).click();
      await expect(dialog).toBeHidden();
      await expect(page.getByRole('region', { name: 'Harbor Coffee' })).toContainText('Dai Nguyen');
    });
  });
});

test.describe('with a finger', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 800 } });
  test('the arrow of a tree only opens', async ({ page }) => {
    await page.goto(storyUrl('react', 'components-treeselect--default'));
    await settled(page);
    const field = page.getByRole('combobox', { name: 'Move to' });
    await field.tap();
    // A finger is not exact: a bit beside it is still the arrow
    await row(page, 'docs').tap({ position: { x: 3, y: 3 } });
    await expect(row(page, 'install')).toBeHidden();
    await expect(row(page, 'docs')).toBeVisible();
    await expect(field).toHaveText('Install');
  });
});
