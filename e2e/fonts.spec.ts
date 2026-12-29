/**
 * 部品の字が、テーマの書体で出るか。ブラウザーは `<code>` と `<button>` に自分の書体を当てるので、部品が何も言わないと、
 * そこだけ別の書体になる。前に漏れていた見本を見る。
 */
import { expect, test } from '@playwright/test';

import { openStory } from './browserParts';

[
  { story: 'components-panelheader--default', at: 'code', what: 'the lines of a panel' },
  {
    story: 'components-comments--on-a-picture',
    at: 'button [class*="count"]',
    what: 'the count on the button of the comments',
  },
  { story: 'markdown-markdown--default', at: 'pre > code', what: 'a block of code in Markdown' },
  { story: 'examples-account-settings--new-api-key', at: 'pre > code', what: 'a block of code' },
].forEach(({ story, at, what }) => {
  test(`the font of the theme is on ${what}`, async ({ page }) => {
    await openStory(page, story);
    const written = page.locator(at).filter({ visible: true });
    await expect(written.first()).toBeVisible();
    const fonts = await written.evaluateAll((all) =>
      all.map((el) => getComputedStyle(el).fontFamily.split(',', 1)[0]),
    );
    // 名前を囲む引用符は、Firefox では付かない。
    expect(fonts.filter((font) => !/^"?Najimu (?:Sans|Mono)"?$/u.test(font ?? ''))).toEqual([]);
  });
});
