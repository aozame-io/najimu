/** 開いているファイルのタブ。`transfer` があると、マウスではブラウザーのドラッグ&ドロップで動く。 */
import { expect, test, type Locator, type Page } from '@playwright/test';

import { boxOf, middleOf, openStory } from './browserParts';

const titles = (row: Locator): Promise<string[]> =>
  row
    .getByRole('tab')
    .evaluateAll((all) => all.map((el) => (el instanceof HTMLElement ? el.title : '')));
const rowOf = (page: Page, name: string): Locator => page.getByRole('tablist', { name });
const tab = (page: Page, name: string): Locator => page.getByRole('tab', { name });

/** Takes a tab, and brings it there. After another one has left, it first glides to its place: `hover` waits. */
async function carry(page: Page, from: Locator, x: number, y: number): Promise<void> {
  await from.hover();
  const start = await middleOf(from);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 8, start.y, { steps: 2 });
  await page.mouse.move(x, y, { steps: 10 });
}

test.describe('the tabs of open files', () => {
  test('should go where they are let go in their row, also below it', async ({ page }) => {
    await openStory(page, 'components-documenttabs--default');
    const row = rowOf(page, 'Open files');
    const last = await boxOf(tab(page, 'README.md'));
    await carry(page, tab(page, 'main.ts'), last.x + last.width + 20, last.y + 200);
    await expect(page.locator('[data-drag-room]')).toHaveCount(1);
    await page.mouse.up();
    await expect.poll(() => titles(row)).toEqual(['style.css', 'README.md', 'main.ts']);
    await expect(page.locator('[data-drag-room]')).toHaveCount(0);
    await expect(tab(page, 'main.ts')).toHaveCSS('opacity', '1');
  });

  test('should stay with Escape', async ({ page }) => {
    await openStory(page, 'components-documenttabs--default');
    const last = await middleOf(tab(page, 'README.md'));
    await carry(page, tab(page, 'main.ts'), last.x, last.y);
    await page.keyboard.press('Escape');
    await page.mouse.up();
    await expect(page.locator('[data-drag-room], [data-dragging]')).toHaveCount(0);
    expect(await titles(rowOf(page, 'Open files'))).toEqual(['main.ts', 'style.css', 'README.md']);
  });

  test('should go to another row, and onto what is below that', async ({ page }) => {
    await openStory(page, 'components-documenttabs--split');
    const right = rowOf(page, 'Right');
    const first = await boxOf(tab(page, 'README.md'));
    await carry(page, tab(page, 'app.tsx'), first.x + 4, first.y + 10);
    await page.mouse.up();
    await expect.poll(() => titles(right)).toEqual(['app.tsx', 'README.md', 'notes.md']);
    await carry(page, tab(page, 'style.css'), first.x + 60, first.y + 120);
    await page.mouse.up();
    await expect
      .poll(() => titles(right))
      .toEqual(['app.tsx', 'README.md', 'notes.md', 'style.css']);
    await expect(tab(page, 'style.css')).toHaveAttribute('aria-selected', 'true');
  });

  test('should move with the drag and drop of the browser, for other windows', async ({ page }) => {
    await openStory(page, 'components-documenttabs--other-windows');
    const row = rowOf(page, 'Open files');
    const last = await boxOf(tab(page, 'style.css'));
    await page.evaluate(() => {
      addEventListener('dragstart', (e) => {
        if (e instanceof DragEvent) document.title = e.dataTransfer?.types.join(' ') ?? '';
      });
    });
    await carry(page, tab(page, 'main.ts'), last.x + last.width - 5, last.y + 100);
    await expect(page.locator('[data-drag-room]')).toHaveCount(1);
    // The element stays on the page until the end, or it would hear of no `dragend`
    await expect(page.locator('[data-dragging]')).toHaveCount(1);
    await page.mouse.up();
    await expect.poll(() => titles(row)).toEqual(['style.css', 'main.ts']);
    await expect(page.locator('[data-drag-room], [data-dragging], [draggable]')).toHaveCount(0);
    expect(await page.title()).toBe('application/x-najimu-tab');
    // Again at once: after a drag of its own, WebKit tells of the next press in another way
    await carry(page, tab(page, 'style.css'), last.x + last.width - 5, last.y + 100);
    await page.mouse.up();
    await expect.poll(() => titles(row)).toEqual(['main.ts', 'style.css']);
    await expect(page.getByText('It was let go outside')).toHaveCount(0);
  });

  test('should close with the cross and with the wheel button', async ({ page }) => {
    await openStory(page, 'components-documenttabs--default');
    const row = rowOf(page, 'Open files');
    await tab(page, 'style.css').hover();
    await page.getByTitle('Close style.css').click();
    await expect.poll(() => titles(row)).toEqual(['main.ts', 'README.md']);
    await tab(page, 'README.md').click({ button: 'middle' });
    await expect.poll(() => titles(row)).toEqual(['main.ts']);
  });

  test('should scroll with the wheel, and begin with the selected one in sight', async ({
    page,
  }) => {
    await openStory(page, 'components-documenttabs--many');
    await expect(tab(page, 'chapter-20.md')).toBeInViewport({ ratio: 1 });
    await tab(page, 'chapter-20.md').hover();
    await page.mouse.wheel(0, -5000);
    await expect(tab(page, 'chapter-1.md')).toBeInViewport({ ratio: 1 });
  });
});
