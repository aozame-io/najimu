/**
 * セレクトの矢印が、枠から離れて、1 つの形に見えるか。スクリーンショットの点を読む。
 * 矢印は背景に描いているので、置き場所と大きさの丸め方がブラウザーと画面の細かさで違う。
 */
import { expect, test, type Locator, type Page } from '@playwright/test';

import { openStory } from './browserParts';

/** Where the arrow is seen in the field, in CSS pixels. `apart` is its distance to the end of the field. */
type Arrow = { apart: number; width: number; height: number; lean: number; pieces: number };

/** Looks for what is not background at the end of the field, inside of its frame. */
const arrowOf = async (page: Page, select: Locator, end: 'left' | 'right'): Promise<Arrow> => {
  const shot = await select.screenshot();
  const box = await select.boundingBox();
  if (box === null) throw new Error('not on the page');
  return page.evaluate(
    async ([data, cssWidth, side]) => {
      const bytes = Uint8Array.from(atob(data), (letter) => letter.codePointAt(0) ?? 0);
      const picture = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
      const { width, height } = picture;
      const canvas = new OffscreenCanvas(width, height).getContext('2d');
      if (canvas === null) throw new Error('no canvas');
      canvas.drawImage(picture, 0, 0);
      const { data: all } = canvas.getImageData(0, 0, width, height);
      const scale = width / cssWidth;
      // `x` counts from the end of the field, whichever side that is
      const light = (x: number, y: number): number => {
        const at = (y * width + (side === 'right' ? width - 1 - x : x)) * 4;
        return (all[at] ?? 0) + (all[at + 1] ?? 0) + (all[at + 2] ?? 0);
      };
      const edge = Math.ceil(3 * scale);
      const ground = light(edge, Math.floor(height / 2));
      const columns = Array.from({ length: Math.floor(24 * scale) - edge }, (_, i) => i + edge);
      // Without the rows at the round corners, where the frame itself comes in from the end
      const corner = Math.ceil(10 * scale);
      const rows = Array.from({ length: height - 2 * corner }, (_, i) => i + corner);
      const marked = columns.map((x) => rows.filter((y) => Math.abs(light(x, y) - ground) > 90));
      const seen = marked.flatMap((ys, i) => (ys.length === 0 ? [] : [i]));
      const first = seen[0] ?? 0;
      const last = seen.at(-1) ?? -1;
      const heights = marked.flat();
      const top = (i: number): number => Math.min(...(marked[i] ?? []));
      return {
        apart: (first + edge) / scale,
        width: (last - first + 1) / scale,
        height: (Math.max(...heights) - Math.min(...heights) + 1) / scale,
        lean: Math.abs(top(first) - top(last)) / scale,
        pieces: seen.filter((i) => !seen.includes(i - 1)).length,
      };
    },
    [shot.toString('base64'), box.width, end] as const,
  );
};

const expectArrow = ({ apart, width, height, lean, pieces }: Arrow): void => {
  expect(apart).toBeGreaterThanOrEqual(8);
  expect(apart).toBeLessThanOrEqual(14);
  expect(width).toBeGreaterThanOrEqual(7);
  expect(width).toBeLessThanOrEqual(11);
  expect(height).toBeGreaterThanOrEqual(3.5);
  expect(height).toBeLessThanOrEqual(7);
  expect(lean).toBeLessThanOrEqual(1);
  expect(pieces).toBe(1);
};

const openSelect = async (page: Page): Promise<Locator> => {
  await openStory(page, 'components-formfield--every-control');
  return page.getByRole('combobox', { name: 'Kind' });
};

[1, 1.25, 1.5, 2, 3].forEach((deviceScaleFactor) => {
  test.describe(`the arrow of a Select on a screen of ${String(deviceScaleFactor)}x`, () => {
    test.use({ deviceScaleFactor });

    test('should be one shape, away from the frame, wherever the field is', async ({ page }) => {
      const select = await openSelect(page);
      // Places between two pixels too
      // oxlint-disable-next-line no-restricted-syntax -- 1 つの欄を順に動かす
      for (const by of [0, 0.3, 0.5, 0.7]) {
        // oxlint-disable-next-line no-await-in-loop -- 同上
        await select.evaluate((el: HTMLElement, px) => {
          el.style.marginInlineStart = `${String(px)}px`;
          el.style.width = `${String(200 + px)}px`;
        }, by);
        // oxlint-disable-next-line no-await-in-loop -- 同上
        expectArrow(await arrowOf(page, select, 'right'));
      }
    });
  });
});

test.describe('the arrow of a Select', () => {
  test.use({ deviceScaleFactor: 2 });

  test('should be on the left where the text runs from right to left', async ({ page }) => {
    const select = await openSelect(page);
    await select.evaluate((el: HTMLElement) => {
      el.dir = 'rtl';
    });
    expectArrow(await arrowOf(page, select, 'left'));
  });

  test('should be seen with high contrast', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' });
    const select = await openSelect(page);
    expectArrow(await arrowOf(page, select, 'right'));
    await select.evaluate((el: HTMLSelectElement) => {
      el.disabled = true;
    });
    expectArrow(await arrowOf(page, select, 'right'));
  });

  test('should have the color of the theme', async ({ page }) => {
    const select = await openSelect(page);
    await select.evaluate((el: HTMLElement) => {
      el.style.setProperty('--najimu-input-bg', '#000');
      el.style.setProperty('--najimu-text-muted', '#fff');
    });
    expectArrow(await arrowOf(page, select, 'right'));
  });
});

test.describe('the arrow of a Select on a phone', () => {
  // Firefox has no `isMobile`
  test.skip(({ browserName }) => browserName === 'firefox');
  test.use({
    deviceScaleFactor: 3,
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });

  test('should be further from the frame', async ({ page }) => {
    const select = await openSelect(page);
    const arrow = await arrowOf(page, select, 'right');
    expectArrow(arrow);
    expect(arrow.apart).toBeGreaterThanOrEqual(12);
  });
});
