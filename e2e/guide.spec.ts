/** ガイドのサイトを、読む人と同じように動かす。中身の文（docs/）ではなく、枠と、画面の移り変わりを見る。 */
import { createRequire } from 'node:module';

import { expect, test, type Page } from '@playwright/test';
import type Axe from 'axe-core';

import { boxOf } from './browserParts';
import { guideUrl } from './guide';

const AXE = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
/** 言語はアドレスで決まる。来た人の言語で移る仕組みに、試験が巻き込まれないようにする */
test.use({ locale: 'en-US' });

/** Put on the page by the script below. */
declare const axe: typeof Axe;

async function open(page: Page, path: string): Promise<void> {
  await page.goto(guideUrl(path));
  // 明暗のボタンの名前は、画面が動き出すと決まる
  await expect(
    page.getByRole('button', { name: /dark theme|ダークモード|light theme|ライトモード/iu }),
  ).toBeVisible();
}

/** ページを読み込み直すと消える印 */
const mark = (page: Page): Promise<void> =>
  page.evaluate(() => {
    document.body.dataset['same'] = '';
  });
const isSame = (page: Page): Promise<boolean> =>
  page.evaluate(() => document.body.dataset['same'] === '');

const repeatedIds = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const ids = Array.from(document.querySelectorAll('[id]'), ({ id }) => id);
    return ids.filter((id, i) => ids.indexOf(id) !== i);
  });

async function problems(page: Page): Promise<string[]> {
  await page.addScriptTag({ path: AXE });
  return page.evaluate(async (tags) => {
    const { violations } = await axe.run(
      // 動く見本は test:docs が見る
      { exclude: ['iframe'] },
      { runOnly: { type: 'tag', values: tags } },
    );
    return violations.flatMap(({ id, nodes }) =>
      nodes.map(
        ({ html, failureSummary }) => `${id}: ${html.slice(0, 200)} ${failureSummary ?? ''}`,
      ),
    );
  }, TAGS);
}

test('ほかのページへ移っても、枠は読み込み直さない。戻れる', async ({ page, browserName }) => {
  await open(page, 'introduction');
  await mark(page);
  await page.getByRole('navigation').getByRole('link', { name: 'Install', exact: true }).click();
  await expect(page).toHaveURL(guideUrl('install'));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Install Najimu');
  await expect(page).toHaveTitle('Install Najimu | Najimu');
  // Navigation API の無いブラウザーでは、ふつうに開く
  const isKept = await page.evaluate(() => 'navigation' in globalThis);
  if (browserName === 'chromium') expect(isKept).toBe(true);
  expect(await isSame(page)).toBe(isKept);
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('What is Najimu');
  await expect(page).toHaveURL(guideUrl('introduction'));
});

test('検索で、日本語の途中の語から見つけて開く', async ({ page }) => {
  await open(page, 'ja/introduction');
  await page.keyboard.press('/');
  await page.keyboard.type('時刻');
  const found = page.getByRole('option').filter({ hasText: '日付と時刻' }).first();
  await expect(found).toBeVisible({ timeout: 15_000 });
  await found.click();
  await expect(page).toHaveURL(/\/ja\/components\/dates/u);
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('明暗を選ぶと、次に開いたときも同じ', async ({ page }) => {
  await open(page, 'install');
  const html = page.locator('html');
  await page.getByRole('button', { name: /dark theme/iu }).click();
  await expect(html).toHaveAttribute('data-najimu-theme', 'dark');
  await page.goto(guideUrl('forms'));
  await expect(html).toHaveAttribute('data-najimu-theme', 'dark');
});

test('言語を替えると、同じページの訳が開く', async ({ page }) => {
  await open(page, 'install');
  await page.locator('header summary').click();
  await page.getByRole('menuitem', { name: '日本語' }).click();
  await expect(page).toHaveURL(guideUrl('ja/install'));
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
});

/** その部分の文字の色と、後ろに見えている地の色 */
const colorsOf = (page: Page, part: string): Promise<{ text: string; ground: string }> =>
  page
    .locator(part)
    .first()
    .evaluate((el) => {
      const around = [...document.querySelectorAll('*')].filter((other) => other.contains(el));
      const grounds = around.map((other) => getComputedStyle(other).backgroundColor);
      return {
        text: getComputedStyle(el).color,
        ground: grounds.findLast((color) => color !== 'rgba(0, 0, 0, 0)') ?? 'none',
      };
    });

(['light', 'dark'] as const).forEach((system) => {
  const other = system === 'light' ? 'dark' : 'light';
  test(`端末が ${system} でも、選んだ明暗に、トップもほかのページも同じ色でそろう`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: system });
    await open(page, 'components/buttons');
    const seen = await colorsOf(page, '.g-article > ul > li');
    await page.getByRole('button', { name: new RegExp(`${other} theme`, 'iu') }).click();
    await expect.poll(() => colorsOf(page, '.g-article > ul > li')).not.toEqual(seen);
    const chosen = await colorsOf(page, '.g-article > ul > li');
    const inside = page.locator('iframe.najimu-example').first().contentFrame();
    await expect(inside.locator('body')).toHaveCSS('background-color', chosen.ground);

    await open(page, '');
    const parts = ['h1', '.g-hero .g-lead', '#g-stage-title', '.g-facts span', '.g-prose p'];
    const all = await Promise.all(parts.map((part) => colorsOf(page, `.g-front ${part}`)));
    expect(all).toEqual(parts.map(() => chosen));
  });
});

test('トップページで見た目を選ぶと、部品の色が変わる', async ({ page }) => {
  await open(page, '');
  const stage = page.locator('.g-stage');
  const colorOf = (): Promise<string> =>
    stage.evaluate((el) => getComputedStyle(el).backgroundColor);
  const before = await colorOf();
  // 読み込みが済むまで、押しても変わらない
  await expect(async () => {
    await page.getByText('Café', { exact: true }).click();
    expect(await colorOf()).not.toBe(before);
  }).toPass();
});

test('動く見本は、ページの明暗に合わせて動き、中身の高さになる', async ({ page }) => {
  await open(page, 'components/buttons');
  const frame = page.locator('iframe.najimu-example').first();
  await frame.scrollIntoViewIfNeeded();
  const inside = frame.contentFrame();
  await expect(inside.getByRole('button', { name: 'Save' })).toBeVisible();
  await page.getByRole('button', { name: /dark theme/iu }).click();
  await expect(inside.locator('[data-najimu-theme="dark"]').first()).toBeAttached();
  const spare = await frame.evaluate(
    (el: HTMLIFrameElement) => el.clientHeight - (el.contentDocument?.body.offsetHeight ?? 0),
  );
  expect(Math.abs(spare)).toBeLessThanOrEqual(2);
});

test('文字は本文も横のメニューもヘッダーも 16px から。小さいものも 14px より小さくしない', async ({
  page,
}) => {
  await open(page, 'forms');
  const sizes = (within: string): Promise<number[]> =>
    page
      .locator(within)
      .evaluateAll((all) =>
        all
          .filter((el) => el.checkVisibility() && el.textContent.trim() !== '')
          .map((el) => Number.parseFloat(getComputedStyle(el).fontSize)),
      );
  const [body, links, every] = await Promise.all([
    sizes('.g-article > p, .g-article > ul > li'),
    sizes('.g-places a, .g-search, [data-sidebar] li li a, .g-code pre'),
    sizes('#guide *'),
  ]);
  expect(body.length).toBeGreaterThan(3);
  expect(links.length).toBeGreaterThan(10);
  expect(Math.min(...body)).toBeGreaterThanOrEqual(16);
  expect(Math.min(...links)).toBeGreaterThanOrEqual(16);
  expect(Math.min(...every)).toBeGreaterThanOrEqual(14);
});

test('スマホでは、メニューを引き出して移る', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await open(page, 'introduction');
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  const drawer = page.locator('dialog[open]');
  await drawer.locator('a', { hasText: 'Install' }).first().click();
  await expect(page).toHaveURL(guideUrl('install'));
  await expect(drawer).toHaveCount(0);
});

test('横のメニューは画面の上から下まで通り、ロゴはその頭にある。閉じると上のバーに移る', async ({
  page,
}) => {
  await open(page, 'introduction');
  const side = page.locator('[id$="-pages"]');
  const bar = page.locator('#guide header');
  const button = bar.getByRole('button', { name: 'Menu', exact: true });
  await expect(side.getByRole('link', { name: 'Najimu', exact: true })).toBeVisible();
  await expect(bar.getByRole('link', { name: 'Najimu', exact: true })).toBeHidden();
  const [menu, top] = [await boxOf(side), await boxOf(bar)];
  expect(menu).toMatchObject({ x: 0, y: 0, height: page.viewportSize()?.height });
  expect(top.y).toBe(0);
  expect(Math.abs(top.x - menu.width)).toBeLessThanOrEqual(1);
  // 端で跳ね返ると、バーやメニューの後ろが見える
  await expect(page.locator('html')).toHaveCSS('overscroll-behavior-y', 'none');
  // 送っても、どちらも残る
  await page.evaluate(() => scrollTo(0, 600));
  expect(await boxOf(side)).toMatchObject({ y: 0 });
  expect(await boxOf(bar)).toMatchObject({ y: 0 });
  await button.click();
  await expect(bar.getByRole('link', { name: 'Najimu', exact: true })).toBeVisible();
  await expect(side.getByRole('link', { name: 'Najimu', exact: true })).toBeHidden();
  expect(await boxOf(bar)).toMatchObject({ x: 0, y: 0 });
});

test('ページの Markdown を、読んでいる言語でコピーする', async ({ page }) => {
  // 書き込んだものを、ページの中で受け取る。クリップボードを読ませてくれないブラウザーがある
  await page.addInitScript(() => {
    navigator.clipboard.write = async ([item]) => {
      const blob = await item?.getType('text/plain');
      document.body.dataset['clip'] = (await blob?.text()) ?? '';
    };
    navigator.clipboard.writeText = (text) => {
      document.body.dataset['clip'] = text;
      return Promise.resolve();
    };
  });
  await open(page, 'ja/components/buttons');
  const clip = (): Promise<string | undefined> =>
    page.evaluate(() => document.body.dataset['clip']);
  await page.getByRole('button', { name: 'ページをコピー' }).click();
  const said = page.locator('.g-page-copy [role="status"]');
  await expect(said).toHaveText('コピーしました');
  const text = await clip();
  expect(text).toContain('/ja/components/buttons\n');
  expect(text).toContain('# ボタン');
  expect(text).toContain('<Button emphasis="strong">');
  expect(text).toContain('| `tone` |');

  const more = page.locator('.g-page-copy summary');
  await more.click();
  await page.getByRole('menuitem', { name: 'Markdown の URL をコピー' }).click();
  const address = guideUrl('ja/components/buttons.md');
  await expect.poll(clip).toBe(address);
  await expect(said).toHaveText('コピーしました');
  await more.click();
  await expect(page.getByRole('menuitem', { name: 'Markdown で開く' })).toHaveAttribute(
    'href',
    new URL(address).pathname,
  );
  const response = await page.request.get(address);
  expect(response.headers()['content-type']).toContain('text/markdown');
});

test('ページをコピーできなかったら、代わりの方法を言う', async ({ page }) => {
  await open(page, 'install');
  await page.route('**/install.md', (route) => route.abort());
  await page.getByRole('button', { name: 'Copy page' }).click();
  await expect(page.locator('.g-page-copy [role="status"]')).toContainText(
    'Open the page as Markdown',
  );
});

test('無いページは、そのページの言語で案内する', async ({ page }) => {
  await page.goto(guideUrl('ja/nothing'));
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
  await expect(page.locator('main a')).toHaveAttribute('href', /\/najimu\/ja\/$/u);
});

test.describe('スクリプトが無いとき', () => {
  test.use({ javaScriptEnabled: false });

  test('文と目次が読めて、動かないボタンは出ない', async ({ page }) => {
    await page.goto(guideUrl('ja/components/buttons'));
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('nav a[aria-current="page"]').first()).toBeVisible();
    await expect(page.locator('.g-copy').first()).toBeHidden();
  });
});

['', 'ja/', 'components/', 'install', 'icons'].forEach((path) => {
  test(`/${path} は axe を通り、id が重ならず、320px に収まる`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, path);
    expect(await problems(page), 'light').toEqual([]);
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
    expect(await problems(page), 'dark').toEqual([]);
    expect(await repeatedIds(page)).toEqual([]);
    await page.setViewportSize({ width: 320, height: 640 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    ).toBeLessThanOrEqual(0);
  });
});
