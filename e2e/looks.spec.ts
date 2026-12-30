/**
 * 見た目を変えても読めて、見分けがつくか。相手はサンプルアプリ（apps/samples/）で、角・字の大きさ・色は URL で決める。
 * 色は、ブラウザーが実際に塗った色を読んで比べる。
 */
import { expect, test, type Page } from '@playwright/test';

import { LOOK_IDS } from '../apps/samples/shared/looks';
import { sampleUrl } from './samples';

const open = async (page: Page, path: string): Promise<void> => {
  await page.goto(sampleUrl(path));
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
};

test('an empty checkbox should not look like a radio button, however round the look is', async ({
  page,
}) => {
  await open(page, 'trip/?lang=en&look=pop&radius=24#packing');
  const box = page.getByRole('checkbox', { name: 'Charger' });
  await expect(box).toHaveCSS('border-top-left-radius', '4px');
  await open(page, 'trip/?lang=en&look=console#packing');
  await expect(box).toHaveCSS('border-top-left-radius', '0px');
});

/** How many names under the plot touch the next one, and how many are written. */
const names = (page: Page): Promise<{ written: number; touching: number }> =>
  page.locator('[class*="names"]').evaluate((row) => {
    const boxes = [...row.children]
      .filter((el) => el.textContent !== '' && getComputedStyle(el).visibility === 'visible')
      .map((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return range.getBoundingClientRect();
      });
    return {
      written: boxes.length,
      touching: boxes.filter((box, i) => box.right > (boxes[i + 1]?.left ?? Infinity)).length,
    };
  });

test.describe('the names under a chart', () => {
  [320, 700, 1100].forEach((width) => {
    [12, 16, 20].forEach((size) => {
      test(`should not touch each other with a text of ${String(size)}px in ${String(width)}px`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 900 });
        await open(page, `monitor/?lang=en&size=${String(size)}`);
        const { written, touching } = await names(page);
        expect(written).toBeGreaterThanOrEqual(3);
        expect(touching).toBe(0);
      });
    });
  });
});

/** The least contrast of the accent as a text, on each background of the look, over many accents. */
const leastContrast = (page: Page): Promise<{ ratio: number; of: string }> =>
  page.locator('#app h1').evaluate((heading) => {
    const app = heading.closest('[style*="--najimu-accent"]');
    if (!(app instanceof HTMLElement)) throw new Error('no tokens around the app');
    const probe = document.createElement('span');
    app.append(probe);
    const canvas = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true });
    if (canvas === null) throw new Error('no canvas');
    const computed = (color: string): string => {
      probe.style.color = color;
      return getComputedStyle(probe).color;
    };
    const luminance = (layers: string[]): number => {
      layers.forEach((color) => {
        canvas.fillStyle = color;
        canvas.fillRect(0, 0, 1, 1);
      });
      const [r = 0, g = 0, b = 0] = [...canvas.getImageData(0, 0, 1, 1).data].map((byte) => {
        const c = byte / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const steps = ['00', '40', '80', 'bf', 'ff'];
    const accents = steps.flatMap((r) => steps.flatMap((g) => steps.map((b) => `#${r}${g}${b}`)));
    const found = accents.flatMap((accent) => {
      app.style.setProperty('--najimu-accent', accent);
      const text = computed('var(--najimu-accent-text)');
      const soft = computed('var(--najimu-accent-soft)');
      return ['bg', 'surface'].flatMap((name) => {
        const behind = computed(`var(--najimu-${name})`);
        return [[behind], [behind, soft]].map((layers) => {
          const [a, b] = [luminance([...layers, text]), luminance(layers)];
          const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
          return {
            ratio,
            of: `${accent} on ${layers.length === 2 ? 'the pale accent on ' : ''}${name}`,
          };
        });
      });
    });
    return found.reduce((least, one) => (one.ratio < least.ratio ? one : least));
  });

test.describe('the accent as a text', () => {
  LOOK_IDS.forEach((look) => {
    (['light', 'dark'] as const).forEach((theme) => {
      test(`should have 4.5:1 whatever the accent is, in the look ${look}, ${theme}`, async ({
        page,
      }) => {
        await open(page, `quiz/?lang=en&look=${look}&theme=${theme}`);
        const { ratio, of } = await leastContrast(page);
        expect(ratio, of).toBeGreaterThanOrEqual(4.5);
      });
    });
  });
});

test('an empty progress bar should not look full where the lines are dark', async ({ page }) => {
  await open(page, 'quiz/?lang=en');
  const bar = page.getByRole('progressbar').first();
  const colors = () =>
    bar.evaluate((el) => {
      const probe = document.createElement('i');
      el.parentElement?.append(probe);
      probe.style.color = 'var(--najimu-border)';
      const line = getComputedStyle(probe).color;
      probe.remove();
      return { empty: getComputedStyle(el).backgroundColor, line };
    });
  const before = await colors();
  await bar.evaluate((el) => {
    el.closest<HTMLElement>('[style*="--najimu-border"]')?.style.setProperty(
      '--najimu-border',
      '#000',
    );
  });
  const after = await colors();
  expect(after.line).toBe('rgb(0, 0, 0)');
  expect(after.empty).toBe(before.empty);
});

test('the first line of a chart should have the main color of the look', async ({ page }) => {
  await open(page, 'monitor/?lang=en&accent=%23b0187f&theme=light');
  const [line, accent] = await page
    .locator('figure[class*="chart"]')
    .first()
    .evaluate((figure) =>
      ['--mark', '--najimu-accent-mark'].map((name) => {
        const probe = document.createElement('i');
        figure.append(probe);
        probe.style.color = `var(${name})`;
        const { color } = getComputedStyle(probe);
        probe.remove();
        return color;
      }),
    );
  expect(line).toBe(accent);
});
