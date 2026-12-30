/** サンプルアプリを、どの見た目・明るさ・言語・幅でも使えるか。axe（WCAG 2.2 AA）と、横のはみ出しを見る。 */
import { createRequire } from 'node:module';

import { expect, test, type Page } from '@playwright/test';
import type Axe from 'axe-core';

import { APPS } from '../apps/samples/shared/apps';
import { LANGUAGES } from '../apps/samples/shared/language';
import { libraryPage } from '../apps/samples/shared/links';
import { LOOK_IDS, type LookId, type Theme } from '../apps/samples/shared/looks';
import { sampleUrl } from './samples';

const AXE = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

type Where = { app: string; look: LookId; theme: Theme; lang?: 'en' | 'ja' | 'zh' };
const pathOf = ({ app, look, theme, lang = 'en' }: Where): string =>
  app === 'library'
    ? `library/${libraryPage(lang, look, theme)}`
    : `${app}/?look=${look}&theme=${theme}&lang=${lang}`;

async function open(page: Page, where: Where): Promise<void> {
  await page.goto(sampleUrl(pathOf(where)));
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
}

/** Put on the page by the script below. */
declare const axe: typeof Axe;

async function problems(page: Page): Promise<string[]> {
  await page.addScriptTag({ path: AXE });
  return page.evaluate(async (tags) => {
    const { violations } = await axe.run(document, {
      runOnly: { type: 'tag', values: tags },
    });
    return violations.flatMap(({ id, nodes }) =>
      nodes
        // axe takes a link to the content for one only at the very top. Here the bar of the samples is above it
        .filter(({ html }) => !(id === 'region' && html.includes('najimu-navigation-skip')))
        .map(({ html, failureSummary }) => `${id}: ${html} ${failureSummary ?? ''}`),
    );
  }, TAGS);
}

const wider = (page: Page): Promise<number> =>
  page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

/* oxlint-disable no-restricted-syntax, no-await-in-loop -- one page, which opens them one after another */
APPS.forEach(({ id: app, look: own }) => {
  test.describe(`the sample ${app}`, () => {
    LOOK_IDS.forEach((look) => {
      test(`should pass axe in the look ${look}, light and dark`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        for (const theme of ['light', 'dark'] as const) {
          await open(page, { app, look, theme });
          expect(await problems(page), theme).toEqual([]);
        }
      });
    });

    test('should pass axe with the panel open', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await open(page, { app, look: own, theme: 'light' });
      await page.getByRole('button', { name: 'Change the look' }).click();
      await expect(page.getByRole('dialog', { name: 'Change the look' })).toBeVisible();
      expect(await problems(page)).toEqual([]);
    });

    LANGUAGES.forEach(({ id: lang }) => {
      test(`should fit a small phone in every look, in ${lang}`, async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 640 });
        for (const look of LOOK_IDS) {
          await open(page, { app, look, theme: 'light', lang });
          expect(await wider(page), look).toBeLessThanOrEqual(0);
        }
      });
    });
  });
});

test('the list of the samples should pass axe and fit a phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const theme of ['light', 'dark'] as const) {
    await page.goto(sampleUrl(`?lang=en&theme=${theme}`));
    await expect(page.getByRole('link', { name: /^Open: /u })).toHaveCount(7);
    expect(await problems(page), theme).toEqual([]);
    expect(await wider(page)).toBeLessThanOrEqual(0);
  }
});
