/**
 * 押したボタンが無くなるときに、フォーカスがどこへ行くか。ブラウザーは、無くなったものと押せなくなったもの（disabled）から
 * フォーカスを外す。そのままだと、キーボードの人はページの先頭に戻され、読み上げの人は今どこにいるか分からなくなる。
 */
import { expect, test, type Locator, type Page } from '@playwright/test';

import { FRAMEWORKS, storyUrl } from './catalogs';

type Case = {
  name: string;
  story: string;
  press: (page: Page) => Locator;
  /** Has the focus then. */
  lands: (page: Page) => Locator;
  /** Only with WebGL, which the Firefox of the CI does not have. */
  needsWebgl?: true;
};

const button = (name: string | RegExp) => (page: Page) =>
  page.getByRole('button', typeof name === 'string' ? { name, exact: true } : { name }).first();
const comments = (page: Page): Locator => page.getByRole('region', { name: 'Comments' });
const closeComments = (page: Page): Locator =>
  comments(page).getByRole('button', { name: 'Close', exact: true });

const CASES: Case[] = [
  ...[
    'components-csvviewer--with-comments',
    'components-jsonviewer--with-comments',
    'code-codeviewer--with-comments',
    'office-docxviewer--with-comments',
    'pdf-pdfviewer--with-comments',
  ].map((story) => ({
    name: `the comments are closed (${story})`,
    story,
    press: closeComments,
    lands: button(/open comments?$/u),
  })),
  {
    name: 'the replies of a comment are shown',
    story: 'components-csvviewer--with-comments',
    press: button('1 reply'),
    lands: (page) => comments(page).getByRole('button', { name: /Count/u, expanded: true }),
  },
  {
    name: 'a reaction is taken back',
    story: 'components-chatreactions--default',
    press: button(/1 person: Aoi Tanaka/u),
    lands: button(/^Thumbs up, 3 people/u),
  },
  {
    name: 'a person in a call is made large',
    story: 'components-videocall--meeting',
    press: button('Show large: Ben'),
    lands: (page) => page.getByRole('button', { name: 'Show large: Ben', pressed: true }),
  },
  {
    name: 'the last of the chosen is removed',
    story: 'components-combobox--several',
    press: button('Remove Australia'),
    lands: (page) => page.getByRole('combobox'),
  },
  {
    name: 'an invitation is taken back',
    story: 'examples-manage-an-organization--people',
    press: button('Take back: emi@example.com'),
    // The first button of the row that is in its place now
    lands: button('Send again: farid@example.com'),
  },
  {
    name: 'an address is removed',
    story: 'components-emailsfield--default',
    press: button('Remove aoi@example.com'),
    lands: button('Remove chloe@example.com'),
  },
  {
    name: 'an action takes its row away',
    story: 'components-swipeactions--open',
    press: button('Delete'),
    lands: button('Actions for Buy milk'),
  },
  {
    name: 'a timer is set back',
    story: 'components-timer--time-up',
    press: button('Reset'),
    lands: button('Start'),
  },
  {
    name: 'a day of the week is opened',
    story: 'components-schedule--week',
    press: button('Tuesday, December 22, 2026'),
    lands: (page) => page.getByRole('group', { name: 'Tuesday, December 22, 2026' }),
  },
  {
    name: 'an empty folder is opened',
    story: 'examples-file-storage--files',
    press: (page) => page.locator('[data-file="contracts"]'),
    lands: (page) => page.locator('[tabindex="-1"]:focus', { hasText: 'This folder is empty' }),
  },
  {
    name: 'a picture is loaded again',
    story: 'components-image--failed',
    press: button('Try again'),
    lands: (page) => page.locator('[tabindex="-1"]:focus', { hasText: 'Green hills' }),
  },
  {
    name: 'the last track of a queue is played',
    story: 'components-nowplaying--default',
    press: button(/^Window Seat/u),
    lands: (page) => page.getByRole('slider', { name: 'Volume' }),
  },
  {
    name: 'what is beside a video is closed',
    story: 'components-stagelayout--theater',
    press: button('Close'),
    lands: button('Chat'),
  },
  {
    name: 'what is beside a video is opened',
    story: 'components-stagelayout--closed',
    press: button('Chat'),
    lands: button('Close'),
  },
  {
    name: 'a video goes to the small window',
    story: 'components-stagelayout--small-window',
    press: button('Small window'),
    lands: (page) => page.getByRole('region', { name: 'The square' }),
  },
  {
    name: 'the list of a map is closed',
    story: 'maps-streetmap--list-of-places',
    press: button('Close the list'),
    lands: button('List of places'),
    needsWebgl: true,
  },
  {
    name: 'a map is loaded again',
    story: 'maps-streetmap--failure',
    press: button('Try again'),
    lands: (page) => page.getByRole('region', { name: 'Shops in the town' }),
  },
  {
    name: 'the pin of a field is removed',
    story: 'maps-placefield--default',
    press: button('Remove the pin'),
    lands: (page) => page.getByRole('textbox', { name: 'Latitude and longitude' }),
  },
  {
    name: 'a map shows all again',
    story: 'maps-worldmap--zoom',
    press: button('Show all'),
    lands: button('Zoom out'),
  },
  {
    name: 'a PDF is loaded again',
    story: 'pdf-pdfviewer--failure',
    press: button('Try again'),
    lands: (page) => page.getByRole('region', { name: 'Quarterly report' }),
  },
];

FRAMEWORKS.forEach((framework) => {
  test.describe(framework === 'preact' ? 'the focus in Preact' : 'the focus in React', () => {
    CASES.forEach(({ name, story, press, lands, needsWebgl = false }) => {
      test(`should have a place when ${name}`, async ({ page, browserName }) => {
        test.skip(needsWebgl && browserName === 'firefox', 'CI の Firefox には WebGL が無い');
        await page.goto(storyUrl(framework, story));
        await settled(page);
        await press(page).focus();
        await expect(press(page)).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(lands(page)).toBeFocused();
      });
    });

    test('should stay on the button that takes back the last change of a picture', async ({
      page,
    }) => {
      await page.goto(storyUrl(framework, 'components-imagecrop--default'));
      await settled(page);
      const undo = button('Undo')(page);
      await button('Zoom in')(page).click();
      await expect(undo).toBeEnabled();
      await undo.focus();
      await expect(async () => {
        await page.keyboard.press('Enter');
        await expect(undo).toHaveAttribute('aria-disabled', 'true', { timeout: 100 });
      }).toPass();
      await expect(undo).toBeFocused();
    });

    // Not by a press: the page scrolls, and the player has less in the corner than at its place
    test('should stay in a video that goes to the small window and back as the page scrolls', async ({
      page,
    }) => {
      await page.goto(storyUrl(framework, 'components-stagelayout--small-window'));
      await page.setViewportSize({ width: 800, height: 600 });
      await settled(page);
      const player = page.getByRole('region', { name: 'The square' });
      const edge = page.getByRole('separator', { name: 'Resize The square' });
      const scrollTo = (top: number): Promise<void> =>
        page.evaluate((to) => window.scrollTo(0, to), top);
      const hasFocus = (): Promise<boolean> =>
        player.evaluate((el) => {
          const now = document.activeElement;
          return el.contains(now) && now?.checkVisibility() === true;
        });
      const goAndBack = async (control: Locator): Promise<void> => {
        await control.focus();
        await scrollTo(10_000);
        await expect(edge).toBeVisible();
        await expect.poll(hasFocus).toBe(true);
        await edge.focus();
        await scrollTo(0);
        await expect(edge).toBeHidden();
        await expect.poll(hasFocus).toBe(true);
      };
      await goAndBack(page.getByRole('slider', { name: 'Volume' }));
      await goAndBack(button('Small window')(page));
    });

    test('should go back to where it was from the buttons of a toast', async ({ page }) => {
      await page.goto(storyUrl(framework, 'components-toast--from-anywhere'));
      await settled(page);
      const archive = button('Archive')(page);
      const press = async (name: string): Promise<void> => {
        await archive.focus();
        await page.keyboard.press('Enter');
        await button(name)(page).focus();
        await page.keyboard.press('Enter');
        await expect(archive).toBeFocused();
      };
      await press('Undo');
      await press('Close');
    });
  });
});

/** The story has played its part: nothing on the page has changed for a while. */
async function settled(page: Page): Promise<void> {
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
