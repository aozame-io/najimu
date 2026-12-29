import type { Page } from '@playwright/test';

import { storyUrl } from '../catalogs';

/**
 * `embed=true`: the story's own interactions do not run, so the part is as it first shows.
 *
 * An empty space and two buttons are put before the part. `navigateToWebContent` clicks the middle of
 * the page, presses Tab, and presses Control+Home: without them that is done to the part itself. A
 * slider went from 40 to 0, and a field had the focus before the test listened. The space takes the
 * click. The Tab lands on the first button, or on the second in NVDA, which counts from its own place on
 * the page (the first thing to read). The way to the part starts before it either way.
 */
export const open = async (page: Page, id: string): Promise<void> => {
  await page.goto(storyUrl('preact', `${id}&embed=true`));
  await page.evaluate(() => {
    const space = document.createElement('div');
    space.style.height = '200vh';
    const buttons = ['Start of the test', 'Next is the part'].map((name) => {
      const button = document.createElement('button');
      button.textContent = name;
      return button;
    });
    document.body.prepend(space, ...buttons);
  });
};
