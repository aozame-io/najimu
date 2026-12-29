/** 上のバーは、トップもほかのページも同じ並びと位置。行き来しても、動いて見えない。 */
import { expect, test, type Page } from '@playwright/test';

import { boxOf } from './browserParts';
import { guideUrl } from './guide';
import { open } from './guidePage';

/** 言語はアドレスで決まる。来た人の言語で移る仕組みに、試験が巻き込まれないようにする */
test.use({ locale: 'en-US' });

/** 画面のいちばん上に並んで見えるものの、名前と左上の位置。目次のボタンは、目次のあるページだけにある */
const placesOf = (page: Page): Promise<string[]> =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('#guide header :is(a, button, summary)')]
      .filter((el) => el.checkVisibility() && el.closest('main, [role="menu"]') === null)
      .map((el) => {
        const { x, y } = el.getBoundingClientRect();
        const name = el.ariaLabel ?? el.textContent.trim();
        // ロゴの右の版は、太さの丸めで 1px まで動く
        return `${name} ${String(Math.round(x / 2) * 2)},${String(Math.round(y))}`;
      })
      .filter((line) => !line.startsWith('On this page'))
      .toSorted(),
  );

[1440, 900, 390].forEach((width) => {
  test(`上のバーは、トップとほかのページで同じ位置（${String(width)}px）`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page, 'components/buttons');
    const inside = await placesOf(page);
    expect(inside.length).toBeGreaterThanOrEqual(5);
    const top = page.getByRole('banner');
    const bar = await boxOf(top);
    await open(page, '');
    expect(await placesOf(page)).toEqual(inside);
    expect(await boxOf(top)).toMatchObject({ y: 0, height: bar.height });
    // 目次の無いページでも、右の端はずれない
    await page.goto(guideUrl('icons'));
    await expect.poll(() => placesOf(page)).toEqual(inside);
  });
});

/** バーの中で隣と重なるもの、窓からはみ出すもの、つぶれたもの */
const crowdedIn = (page: Page): Promise<string[]> =>
  page
    .getByRole('banner')
    .locator('a, button, summary, .g-version')
    .evaluateAll((all) => {
      const boxes = all
        .filter((el) => el.checkVisibility() && el.querySelector('summary') === null)
        .filter((el) => el.closest('[role="menu"]') === null)
        .map((el) => ({ name: el.ariaLabel ?? el.textContent, box: el.getBoundingClientRect() }))
        .toSorted((a, b) => a.box.left - b.box.left);
      return boxes
        .filter(
          ({ box }, i) =>
            box.left < (boxes[i - 1]?.box.right ?? 0) - 0.5 ||
            box.right > innerWidth + 0.5 ||
            box.width < 20,
        )
        .map(({ name }) => `${name} ${String(innerWidth)}px`);
    });

[
  { what: '版が文字だけ', name: 'Najimu', version: 'main' },
  { what: '名前が長い', name: 'Display Board Application', version: 'alpha.10' },
].forEach(({ what, name, version }) => {
  test(`上のバーの中は、どの幅でも、メニューを開けても閉じても重ならない（${what}）`, async ({
    page,
  }) => {
    await open(page, 'components/buttons');
    await page.getByRole('banner').evaluate(
      (bar, words) => {
        bar.querySelector('.g-home > :not(.g-logo)')?.replaceChildren(words.name);
        const label = Object.assign(document.createElement('span'), { className: 'g-version' });
        label.append(words.version);
        bar.querySelector('.g-head')?.append(label);
      },
      { name, version },
    );
    const button = page.locator('#guide header [aria-controls$="-pages"]');
    const widths = [320, 360, 390, 480, 600, 760, 761, 1001, 1024, 1056, 1057, 1101, 1440];
    const crowded = await widths.reduce<Promise<string[]>>(async (before, width) => {
      const found = await before;
      await page.setViewportSize({ width, height: 800 });
      found.push(...(await crowdedIn(page)));
      if (!(await button.isVisible())) return found;
      await button.click();
      found.push(...(await crowdedIn(page)));
      return found;
    }, Promise.resolve([]));
    expect(crowded).toEqual([]);
  });
});

test('Tab キーで、メニューのボタン、ロゴ、リンク、検索の順に進む', async ({ page }) => {
  await open(page, 'components/buttons');
  const bar = page.getByRole('banner');
  await bar.getByRole('button', { name: 'Menu', exact: true }).focus();
  await page.keyboard.press('Tab');
  await expect(bar.getByRole('link', { name: 'Najimu', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(bar.getByRole('link', { name: 'Guide', exact: true })).toBeFocused();
  await bar.getByRole('link', { name: 'Catalog', exact: true }).focus();
  await page.keyboard.press('Tab');
  await expect(bar.getByRole('button', { name: 'Search' })).toBeFocused();
});

/** 名前が、バーの中でどう見えるか */
const nameIn = (page: Page, name: string): Promise<string> =>
  page
    .getByRole('banner')
    .locator('.g-home')
    .evaluate((home, text) => {
      const label = home.querySelector('.g-home > :not(.g-logo)');
      if (label === null) return 'なし';
      label.replaceChildren(text);
      if (label.getBoundingClientRect().top >= home.getBoundingClientRect().bottom)
        return 'ロゴだけ';
      return label.scrollWidth > label.clientWidth ? '途中まで' : '全部';
    }, name);

[
  { width: 390, name: '@okeru/pwa', seen: '全部' },
  { width: 360, name: '@okeru/pwa', seen: '途中まで' },
  { width: 390, name: 'Display Board Application', seen: '途中まで' },
  { width: 360, name: 'Najimu', seen: '全部' },
  // 1、2文字しか残らない幅では、名前を出さない
  { width: 320, name: '@okeru/pwa', seen: 'ロゴだけ' },
  { width: 320, name: 'Najimu', seen: 'ロゴだけ' },
].forEach(({ width, name, seen }) => {
  test(`幅 ${String(width)}px のバーで、名前「${name}」の見え方は「${seen}」`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page, 'components/buttons');
    await page.evaluate(() => document.fonts.ready);
    expect(await nameIn(page, name)).toBe(seen);
    expect(await crowdedIn(page)).toEqual([]);
  });
});
