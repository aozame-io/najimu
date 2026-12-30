/** グラフの数の吹き出しが、狭い所でもグラフの外に出ないか。外に出ると、パネルの中が横に動くか、数が切れる。 */
import { expect, test } from '@playwright/test';

import { boxOf, openStory } from './browserParts';

/** 見本と、触れる所 */
const CHARTS = [
  ['charts-barchart--notes', 'column'],
  ['charts-barchart--long-names', 'column'],
  ['charts-linechart--default', 'column'],
  ['charts-histogram--default', 'column'],
  ['charts-heatmap--long-names', 'field'],
  ['charts-treemap--default', 'field'],
  ['charts-statetimeline--default', 'span'],
  ['charts-boxplot--default', 'strip'],
] as const;

test.use({ viewport: { width: 320, height: 800 } });

CHARTS.forEach(([story, part]) => {
  test(`${story}: 吹き出しはグラフの幅に収まる`, async ({ page }) => {
    await openStory(page, story);
    const figure = page.getByRole('figure').first();
    // 名前の無い帯や列なので、クラスで探して印を付ける。中身を長くして、どの見本でも幅いっぱいにする
    await figure.evaluate((el, own) => {
      el.querySelectorAll<HTMLElement>('[class*="tip"]').forEach((tip) => {
        if (/tip-|tip_*(?:line|row)/u.test(tip.className)) return;
        const line =
          tip.parentElement?.className.includes('tip-line') === true ? tip.parentElement : tip;
        const place = line.parentElement?.closest(`[class*="${own}"]:not(ul)`);
        const touched = own === 'span' || own === 'strip' ? line.previousElementSibling : place;
        if (touched instanceof HTMLElement) touched.dataset['place'] = '';
        tip.dataset['tip'] = '';
        tip.append(' A long sentence that says why there are more of them than before.');
      });
    }, part);
    const places = figure.locator('[data-place]');
    const count = await places.count();
    expect(count).toBeGreaterThan(0);
    const own = await boxOf(figure);
    const wrong = await [
      ...new Set([0, 1, Math.floor(count / 2) - 1, Math.floor(count / 2), count - 1]),
    ]
      .filter((at) => at >= 0 && at < count)
      .reduce<Promise<string[]>>(async (before, at) => {
        const all = await before;
        await places.nth(at).hover();
        const tip = await boxOf(figure.locator('[data-tip]:visible'));
        const isIn = tip.x >= own.x - 1 && tip.x + tip.width <= own.x + own.width + 1;
        return isIn ? all : [...all, `${String(at)}: ${JSON.stringify(tip)}`];
      }, Promise.resolve([]));
    expect(wrong).toEqual([]);
    expect(await figure.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
  });
});
