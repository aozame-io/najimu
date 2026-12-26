/** クリップボードと、書き出した画像。ブラウザーごとに受け取る形式と許し方が違う。 */
import { expect, test, type Page } from '@playwright/test';

import { button, openStory } from './browserParts';

type Pasted = { text: string; files: { type: string; base64: string }[] };

/** Pastes into a field of its own, and tells what came. */
const pasted = async (page: Page): Promise<Pasted> => {
  const field = await page.evaluateHandle(() => {
    const el = document.createElement('textarea');
    document.body.prepend(el);
    el.focus();
    const came = new Promise<Pasted>((resolve) => {
      el.addEventListener('paste', (e) => {
        const text = e.clipboardData?.getData('text/plain') ?? '';
        const read = [...(e.clipboardData?.files ?? [])].map(async (file) => {
          const bytes = new Uint8Array(await file.arrayBuffer());
          const letters = Array.from(bytes, (byte) => String.fromCodePoint(byte)).join('');
          return { type: file.type, base64: btoa(letters) };
        });
        resolve(Promise.all(read).then((files) => ({ text, files })));
      });
    });
    return { came };
  });
  await page.keyboard.press('ControlOrMeta+v');
  return field.evaluate(({ came }) => came);
};

/** How many of the pixels of a picture are dark and light. What is see-through is neither. */
type Pixels = { width: number; dark: number; light: number };
const pixelsOf = (page: Page, base64: string, type: string): Promise<Pixels> =>
  page.evaluate(
    async ([data, mime]) => {
      const bytes = Uint8Array.from(atob(data), (letter) => letter.codePointAt(0) ?? 0);
      const picture = await createImageBitmap(new Blob([bytes], { type: mime }));
      const { width, height } = picture;
      const canvas = new OffscreenCanvas(width, height).getContext('2d');
      if (canvas === null) throw new Error('no canvas');
      canvas.drawImage(picture, 0, 0);
      const { data: all } = canvas.getImageData(0, 0, width, height);
      const found = { width, dark: 0, light: 0 };
      Array.from({ length: width * height }, (_, i) => i * 4).forEach((at) => {
        if ((all[at + 3] ?? 0) < 128) return;
        if ((all[at] ?? 0) < 128) found.dark += 1;
        else found.light += 1;
      });
      return found;
    },
    [base64, type] as const,
  );

test.describe('the clipboard', () => {
  // Stories without a play: the one of a story puts a stand-in in place of the clipboard
  test('should get the text of a CopyButton', async ({ page }) => {
    await openStory(page, 'code-codeviewer--marked-lines');
    await button(page, 'Copy').click();
    await expect(page.getByRole('status')).toHaveText('Copied');
    const { text } = await pasted(page);
    expect(text).toMatch(/^import \{ useState, type ReactNode \} from 'react';\n/u);
  });

  test('should get a picture as a PNG', async ({ page }) => {
    await openStory(page, 'components-copybutton--picture');
    await button(page, 'Copy').click();
    await expect(page.getByRole('status')).toHaveText('Copied');
    const { files } = await pasted(page);
    const [{ type, base64 } = { type: '', base64: '' }] = files;
    expect(type).toBe('image/png');
    const { width, dark, light } = await pixelsOf(page, base64, type);
    expect(width).toBeGreaterThan(300);
    expect(dark + light).toBeGreaterThan(10_000);
  });
});

test('should save a code as a PNG that is drawn, not empty', async ({ page }) => {
  await openStory(page, 'components-qrcode--make-and-save');
  const coming = page.waitForEvent('download');
  await button(page, 'Save as PNG').click();
  const file = await coming;
  expect(file.suggestedFilename()).toMatch(/\.png$/u);
  const chunks = await Array.fromAsync(await file.createReadStream());
  const data = Buffer.concat(chunks).toString('base64');
  const { width, dark, light } = await pixelsOf(page, data, 'image/png');
  expect(width).toBeGreaterThanOrEqual(1024);
  expect(dark).toBeGreaterThan(1000);
  expect(light).toBeGreaterThan(1000);
});
