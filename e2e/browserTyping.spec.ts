/** 文字の入力。編集できる要素、元に戻す操作、貼り付けの扱いは、エンジンごとに作りが違う。 */
import { expect, test } from '@playwright/test';

import { boxOf, button, openStory } from './browserParts';

test.describe('typing', () => {
  test('should put an emoji where the caret is, and take it back with undo', async ({ page }) => {
    await openStory(page, 'components-emojipicker--in-a-chat-field');
    const field = page.getByRole('textbox', { name: 'Message' });
    await field.fill('');
    await field.pressSequentially('Hello you');
    await Array.from({ length: 4 }).reduce<Promise<void>>(
      (before) => before.then(() => page.keyboard.press('ArrowLeft')),
      Promise.resolve(),
    );
    await button(page, 'Emoji').click();
    await page.getByRole('searchbox').fill('party popper');
    await page.getByRole('dialog').getByLabel('party popper', { exact: true }).click();
    await expect(field).toHaveValue('Hello🎉 you');
    await field.focus();
    await page.keyboard.press('ControlOrMeta+z');
    await expect(field).toHaveValue('Hello you');
  });

  test('should write rich text with the keys', async ({ page }) => {
    await openStory(page, 'markdown-richtexteditor--default');
    const note = page.getByRole('textbox', { name: 'Note' });
    await note.click();
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.press('Backspace');
    await expect(note).toHaveText('');
    await page.keyboard.type('Plain and ');
    await page.keyboard.press('ControlOrMeta+b');
    await page.keyboard.type('bold');
    await page.keyboard.press('ControlOrMeta+b');
    await page.keyboard.type(' again');
    await page.keyboard.press('Enter');
    await page.keyboard.type('- One');
    await page.keyboard.press('Enter');
    await page.keyboard.type('Two');
    await expect(note.locator('p').first()).toHaveText('Plain and bold again');
    await expect(note.locator('strong')).toHaveText('bold');
    await expect(note.getByRole('listitem')).toHaveText(['One', 'Two']);
    await page.keyboard.press('Shift+Home');
    await page.keyboard.press('Delete');
    await page.keyboard.press('Backspace');
    await expect(note.getByRole('listitem')).toHaveText(['One']);
  });

  test('should paste rich text from another page into the editor', async ({ page }) => {
    await openStory(page, 'markdown-richtexteditor--default');
    await page.evaluate(() => {
      const from = document.createElement('div');
      from.id = 'from';
      from.innerHTML = '<p>From <b>another</b> <a href="https://example.com/">page</a></p>';
      document.body.prepend(from);
      getSelection()?.selectAllChildren(from);
    });
    await page.keyboard.press('ControlOrMeta+c');
    const note = page.getByRole('textbox', { name: 'Note' });
    await note.click();
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.press('ControlOrMeta+v');
    await expect(note).toHaveText('From another page');
    await expect(note.locator('strong')).toHaveText('another');
    await expect(note.getByRole('link', { name: 'page' })).toBeVisible();
  });

  test('should fill in a date with the digits alone', async ({ page }) => {
    await openStory(page, 'components-datepicker--default');
    await page.getByRole('textbox', { name: 'month Delivery' }).click();
    await page.keyboard.type('02');
    await page.keyboard.type('28');
    await page.keyboard.type('2027');
    await expect(page.getByRole('textbox', { name: 'month Delivery' })).toHaveValue('02');
    await expect(page.getByRole('textbox', { name: 'day Delivery' })).toHaveValue('28');
    await expect(page.getByRole('textbox', { name: 'year Delivery' })).toHaveValue('2027');
  });

  test('should make the field of a comment as high as its text', async ({ page }) => {
    await openStory(page, 'components-comments--new-comment');
    const field = page.getByRole('textbox', { name: 'New comment' });
    await field.click();
    const { height } = await boxOf(field);
    await page.keyboard.type('One');
    await page.keyboard.press('Shift+Enter');
    await page.keyboard.type('Two');
    await page.keyboard.press('Shift+Enter');
    await page.keyboard.type('Three');
    await page.keyboard.press('Shift+Enter');
    await page.keyboard.type('Four');
    const grown = await boxOf(field);
    expect(grown.height).toBeGreaterThan(height + 20);
    expect(await field.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1);
  });
});
