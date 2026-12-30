/** `ref`, `onFocus` and `onBlur` of the controls of several elements, compiled for each framework, in a real Chrome. */
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';

import { FRAMEWORKS } from '../../../../scripts/library/compile';
import { warmChrome } from '../../../../tests/support/chrome';
import { PACK_TIME } from '../../../../tests/support/packed';
import { openPages, type Pages } from '../openPages';

warmChrome();

let pages: Pages;
beforeAll(async () => {
  pages = await openPages();
}, PACK_TIME);
afterAll(() => pages.close());

/** Goes through each control by its `ref`, and to a button outside. What did not go as it should. */
const THROUGH = `(() => {
  const wrong = [];
  for (const [name, it] of Object.entries(window.fieldFocus)) {
    const el = it.ref.current;
    const outer = document.querySelector('[data-testid="' + name + '"]');
    if (outer === null) wrong.push(name + ': no data-testid');
    if (el === null) { wrong.push(name + ': no ref'); continue; }
    if (outer !== null && !outer.contains(el)) wrong.push(name + ': the ref is elsewhere');
    const [focused, left] = [it.focused, it.left];
    el.focus();
    if (document.activeElement !== el) wrong.push(name + ': does not take the focus');
    document.getElementById('focus-draw').focus();
    if (it.focused !== focused + 1 || it.left !== left + 1)
      wrong.push(name + ': told ' + (it.focused - focused) + ' and ' + (it.left - left));
  }
  return wrong;
})()`;

describe.each(FRAMEWORKS)('%s', (framework) => {
  test('a form library reaches each control, also after it is drawn again, and lets go of it', async () => {
    await pages.load(framework);
    const { view } = pages;
    const says = () => pages.read('#focus-says');
    await says();
    expect(await view.evaluate<string[]>(THROUGH)).toEqual([]);
    expect(await view.evaluate<number>('Object.keys(window.fieldFocus).length')).toBe(17);

    await view.evaluate(`document.getElementById('focus-draw').click()`);
    expect(await says()).toEqual({ drawn: 1, isGone: false });
    expect(await view.evaluate<string[]>(THROUGH)).toEqual([]);

    await view.evaluate(`document.getElementById('focus-remove').click()`);
    expect(await says()).toEqual({ drawn: 1, isGone: true });
    const kept = `Object.keys(window.fieldFocus).filter((name) => window.fieldFocus[name].ref.current !== null)`;
    expect(await view.evaluate<string[]>(kept)).toEqual([]);
  });
});
