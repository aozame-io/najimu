/**
 * ブラウザーで差が出やすい所を、本物の入力で動かす試験（browser*.spec.ts）が使うもの。
 *
 * 見本の play（stories.spec.ts）が送るのは作ったイベントなので、文字の入力・貼り付け・ドラッグ・スクロールを
 * ブラウザーがどう扱うかまでは分からない。browser*.spec.ts で見るのはそこだけで、Chrome・Safari のエンジン・Firefox の
 * どれでも回る。差はブラウザーから来るので、React の見本だけを使う。
 */
import { expect, type Locator, type Page } from '@playwright/test';
import { gotoStory } from '@soroe/soroe/playwright';

import { urlOf } from './catalogs';

/** Opens a story with React, and waits until its play function is done. */
export const openStory = (page: Page, story: string): Promise<Locator> =>
  gotoStory(page, story, { url: urlOf('react') });

export const button = (page: Page, name: string): Locator =>
  page.getByRole('button', { name, exact: true });

type Point = { x: number; y: number };
type Box = Point & { width: number; height: number };

/** A list that draws only what is seen changes its elements while it scrolls: it takes the next one then. */
export async function boxOf(el: Locator): Promise<Box> {
  const found: Box[] = [];
  await expect(async () => {
    const box = await el.boundingBox();
    if (box === null) throw new Error('not on the page');
    found.push(box);
  }).toPass({ timeout: 5000 });
  const [box] = found;
  if (box === undefined) throw new Error('not on the page');
  return box;
}
export const middleOf = async (el: Locator): Promise<Point> => {
  const { x, y, width, height } = await boxOf(el);
  return { x: x + width / 2, y: y + height / 2 };
};

/** Holds the pointer down at `from`, moves it by `x` and `y`, and lets go. */
export const drag = async (page: Page, from: Point, x: number, y: number): Promise<void> => {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + x, from.y + y, { steps: 8 });
  await page.mouse.up();
};

/**
 * The story has played its part, and nothing on the page has changed for a while. A quiet page alone does not
 * say so: a play function also waits, such as for a PDF, and takes the focus after that.
 */
export async function settled(page: Page): Promise<void> {
  // What `gotoStory` waits for
  await page.waitForFunction('globalThis.__SOROE__?.opened !== undefined');
  await expect(page.locator('#storybook-root > *').first()).toBeVisible();
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        let quiet = setTimeout(resolve, 400);
        new MutationObserver(() => {
          clearTimeout(quiet);
          quiet = setTimeout(resolve, 400);
        }).observe(document, { childList: true, subtree: true, attributes: true });
        // Some never come to rest, such as a clock
        setTimeout(resolve, 3000);
      }),
  );
}
