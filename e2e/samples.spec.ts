/**
 * サンプルアプリ（apps/samples/）を、サイトに出す形のまま、使う人と同じように動かす。
 * 計算と言葉は apps/samples/tests/ が、読み上げや色の濃さは samplesA11y.spec.ts が見る。
 */
import { expect, test, type Locator, type Page } from '@playwright/test';

import { sampleUrl } from './samples';

const APPS = ['cafe', 'monitor', 'watch', 'trip', 'radio', 'quiz'] as const;

const errors: string[] = [];
test.beforeEach(({ page }) => {
  errors.length = 0;
  page.on('pageerror', ({ message }) => errors.push(message));
});
test.afterEach(() => {
  expect(errors).toEqual([]);
});

const button = (at: Page | Locator, name: string | RegExp): Locator =>
  at.getByRole('button', { name });
/** A choice whose input lies hidden under its text, as in `SegmentedControl` and `Switch`: people press the text. */
const pick = (at: Page | Locator, text: string): Promise<void> =>
  at.locator('label').filter({ hasText: text }).click();
/** The value of a CSS variable as the app has it. */
const variable = (page: Page, name: string): Promise<string> =>
  page
    .locator('#app h1')
    .evaluate((el, of) => getComputedStyle(el).getPropertyValue(of).trim(), name);

test.describe('the café', () => {
  test('should take an order from the menu to the counter', async ({ page }) => {
    await page.goto(sampleUrl('cafe/?lang=en'));
    await button(page, 'Choose Milk coffee, ¥560').click();
    const sheet = page.getByRole('dialog', { name: 'Milk coffee' });
    await pick(sheet, 'Large');
    await sheet.getByRole('checkbox', { name: /Oat milk/u }).check();
    await sheet.getByLabel('How many').fill('2');
    await button(sheet, 'Add to the order · ¥1,400').click();
    await expect(sheet).toBeHidden();
    await expect(page.getByText('Milk coffee is in your order.')).toBeVisible();
    const order = page.getByRole('list', { name: 'Your order' });
    await expect(order).toContainText('Milk coffee × 2');
    await expect(order).toContainText('Large · Oat milk');

    // Without a name it is not sent, and the focus goes to what is missing
    await button(page, 'Place the order').click();
    const name = page.getByRole('textbox', { name: /^Name/u });
    await expect(name).toBeFocused();
    await expect(name).toHaveAttribute('aria-invalid', 'true');
    await name.fill('Mio');
    await button(page, 'Place the order').click();
    await expect(page.getByText(/Mio/u)).toBeVisible();
    await button(page, 'New order').click();
    await expect(page.getByText('Nothing yet').first()).toBeVisible();
  });

  test('should take a line out again', async ({ page }) => {
    await page.goto(sampleUrl('cafe/?lang=en'));
    await pick(page, 'Food');
    await button(page, /Choose Thick toast/u).click();
    const sheet = page.getByRole('dialog', { name: 'Thick toast' });
    // Food has no size and no milk
    await expect(sheet.getByRole('checkbox')).toHaveCount(0);
    await button(sheet, /Add to the order/u).click();
    await button(page, 'Remove Thick toast').click();
    await expect(page.getByText('Nothing yet').first()).toBeVisible();
  });
});

test('the plant should raise an alarm that can be put away', async ({ page }) => {
  await page.goto(sampleUrl('monitor/?lang=en'));
  const alarm = page.getByText('Above the limit', { exact: true });
  await expect(page.getByText('As of 14:00')).toBeVisible();
  await expect(alarm).toBeHidden();
  const next = button(page, 'Next reading');
  await expect(async () => {
    await next.click();
    await expect(alarm).toBeVisible({ timeout: 100 });
  }).toPass();
  await button(page, 'Seen').click();
  await expect(alarm).toBeHidden();
});

test('the plant should read by itself only while it is live', async ({ page }) => {
  await page.goto(sampleUrl('monitor/?lang=en'));
  await pick(page, 'Live');
  await expect(button(page, 'Next reading')).toBeDisabled();
  await expect(page.getByText('As of 14:05')).toBeVisible();
  await pick(page, 'Live');
  await expect(button(page, 'Next reading')).toBeEnabled();
});

test('the shop should show one span of time in all of its views', async ({ page }) => {
  await page.goto(sampleUrl('watch/?lang=en'));
  await button(page, 'Time range: Last 1 hour').click();
  await button(page, 'Last 4 hours').click();
  await expect(button(page, 'Time range: Last 4 hours')).toBeVisible();

  // A bar leads to its part of the time
  await page
    .getByRole('group', { name: 'Failed payments over time' })
    .getByRole('button')
    .nth(3)
    .click();
  await expect(button(page, 'Time range: Last 4 hours')).toBeHidden();

  await button(page, 'Enlarge Requests a minute').click();
  const large = page.getByRole('dialog', { name: 'Requests a minute' });
  await expect(large).toBeVisible();
  await button(large, 'Close').click();
  await expect(large).toBeHidden();

  await page.getByRole('tab', { name: 'Logs' }).click();
  const field = page.getByRole('combobox', { name: 'Search the logs' });
  await field.fill('service:web -level:info');
  await field.press('Escape');
  await field.press('Enter');
  await expect(page.getByText('No line is like this')).toBeVisible();
  await button(page, 'All lines').click();
  await expect(page.getByText('240 lines')).toBeVisible();

  await page.getByRole('tab', { name: 'Requests' }).click();
  // Once among the parts of the trace, and once in the flames below it
  const part = page.getByRole('treeitem', { name: /^toHtml/u }).first();
  await part.click();
  await expect(part).toHaveAttribute('aria-selected', 'true');
});

test('the trip should keep what is packed, and follow the back button', async ({ page }) => {
  await page.goto(sampleUrl('trip/?lang=en'));
  await page.getByRole('tab', { name: 'Sunday' }).click();
  await expect(page.getByText('Morning market')).toBeVisible();
  await page.getByRole('link', { name: 'Packing' }).first().click();
  await expect(page.getByRole('heading', { level: 1, name: 'Packing' })).toBeVisible();
  await page.getByLabel('Something else').fill('Playing cards');
  await button(page, 'Add').click();
  await page.getByRole('checkbox', { name: 'Playing cards' }).check();
  await page.getByRole('link', { name: 'Budget' }).first().click();
  await expect(page.getByText('¥52,000').first()).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('checkbox', { name: 'Playing cards' })).toBeChecked();
  await button(page, 'Remove Playing cards').click();
  await expect(page.getByRole('checkbox', { name: 'Playing cards' })).toHaveCount(0);
  await button(page, 'Undo').click();
  await expect(page.getByRole('checkbox', { name: 'Playing cards' })).toBeVisible();
});

test('the radio should play a tune, and show it large', async ({ page }) => {
  await page.goto(sampleUrl('radio/?lang=en'));
  await button(page, /Rain on the Window/u)
    .first()
    .click();
  const audio = page.locator('audio');
  await expect
    .poll(() => audio.evaluate((el: HTMLAudioElement) => (el.paused ? 0 : el.currentTime)))
    .toBeGreaterThan(0);
  const like = button(page, 'Like Street Lamps');
  await like.click();
  await expect(like).toHaveAttribute('aria-pressed', 'true');
});

test('the quiz should go from the first question to the stars', async ({ page }) => {
  await page.goto(sampleUrl('quiz/?lang=en'));
  await button(page, 'Check').click();
  await expect(page.getByRole('status').filter({ hasText: 'Choose' })).toBeVisible();
  const answer = async (name: string): Promise<void> => {
    await page.getByRole('radio', { name }).check();
    await button(page, 'Check').click();
    await button(page, /^(?:Next question|See the result)$/u).click();
  };
  await answer('Six'); // wrong
  // A screen reader goes on at the new question
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await answer('Mercury');
  await answer('Nectar');
  await answer('Six');
  await answer('Water');
  await expect(page.getByRole('img', { name: /4/u })).toBeVisible();
  await button(page, 'Play again').click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('spider');
});

test.describe('the panel over each app', () => {
  APPS.forEach((app) => {
    test(`should change the look of ${app} at once, and keep it in the address`, async ({
      page,
    }) => {
      await page.goto(sampleUrl(`${app}/?lang=en`));
      const first = await variable(page, '--najimu-bg');
      await button(page, 'Change the look').click();
      const panel = page.getByRole('dialog', { name: 'Change the look' });
      await panel.getByRole('radio', { name: /^Paper/u }).check();
      await pick(panel, 'Dark');
      await expect.poll(() => variable(page, '--najimu-radius-m')).toBe('3px');
      expect(await variable(page, '--najimu-bg')).not.toBe(first);
      await panel.getByRole('slider', { name: 'Corners' }).press('Home');
      await expect.poll(() => variable(page, '--najimu-radius-m')).toBe('0px');
      await expect(panel.getByRole('region', { name: 'For your app' })).toContainText('radius: 0');
      const address = new URL(page.url());
      expect(Object.fromEntries(address.searchParams)).toEqual({
        look: 'paper',
        theme: 'dark',
        lang: 'en',
        radius: '0',
      });

      // Somebody else who gets the link sees the same
      await page.reload();
      await expect.poll(() => variable(page, '--najimu-radius-m')).toBe('0px');
      await button(page, 'Change the look').click();
      await button(panel, 'Back to the look as it was').click();
      await expect.poll(() => variable(page, '--najimu-radius-m')).toBe('3px');
    });
  });

  test('should change the language of the app, the page and its title', async ({ page }) => {
    await page.goto(sampleUrl('cafe/?lang=en'));
    await button(page, 'Change the look').click();
    await pick(page, '日本語');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
    await expect(page).toHaveTitle('カフェで注文する – Najimu');
    await expect(page.getByRole('dialog', { name: '見た目を変える' })).toBeVisible();
  });
});

test('the list should lead to each app, in the language and the theme that were chosen', async ({
  page,
}) => {
  await page.goto(sampleUrl('?lang=en'));
  await pick(page, '简体中文');
  await pick(page, '深色');
  const links = page.getByRole('link', { name: /^打开：/u });
  await expect(links).toHaveCount(7);
  const hrefs = await links.evaluateAll((all) => all.map((el) => el.getAttribute('href') ?? ''));
  /* oxlint-disable no-restricted-syntax, no-await-in-loop -- one page, which opens them one after another */
  for (const href of hrefs) {
    await page.goto(sampleUrl(href));
    await expect(page.locator('html')).toHaveAttribute('lang', /^zh/u);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('[data-najimu-theme=dark]').first()).toBeAttached();
  }
  /* oxlint-enable no-restricted-syntax, no-await-in-loop */
});

test.describe('the library, without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('should sign somebody up, and change the look by a link', async ({ page }) => {
    await page.goto(sampleUrl('library/en/paper-light.html'));
    await expect(page.locator('script')).toHaveCount(0);
    await button(page, /Old maps of the river/u).click();
    const dialog = page.getByRole('dialog', { name: /Old maps of the river/u });
    await dialog.getByRole('textbox', { name: /^Name/u }).fill('Mio');
    await button(dialog, 'Sign up').click();
    await expect(page).toHaveURL(/\/en\/thanks-paper-light\.html\??$/u);
    await page.getByRole('main').getByRole('link').click();
    await expect(page.getByRole('heading', { level: 1, name: 'Events in June' })).toBeVisible();

    await button(page, 'Change the look').click();
    await page.getByRole('link', { name: 'Neon' }).click();
    await expect(page).toHaveURL(/\/en\/neon-light\.html$/u);
  });

  test('should open at its folder', async ({ page }) => {
    await page.goto(sampleUrl('library/'));
    await expect(page.getByRole('heading', { level: 1, name: 'Events in June' })).toBeVisible();
  });
});
