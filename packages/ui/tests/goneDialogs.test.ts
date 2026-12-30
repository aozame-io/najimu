/**
 * Dialogs that the app takes away while they are open, as one does that draws them only when it asks:
 * `{asks && <ConfirmDialog open … />}`. The browser gives the focus back only when a dialog is closed. In a
 * real Chrome, compiled for each framework.
 */
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';

import { FRAMEWORKS } from '../../../scripts/library/compile';
import { warmChrome } from '../../../tests/support/chrome';
import { PACK_TIME } from '../../../tests/support/packed';
import { openPages, type Pages } from './openPages';

warmChrome();

let pages: Pages;
beforeAll(async () => {
  pages = await openPages('goneDialogs');
}, PACK_TIME);
afterAll(() => pages.close());

const run = <T>(script: string): Promise<T> => pages.view.evaluate<T>(script);
/** Presses the button with these words, with the keyboard. */
const press = async (words: string): Promise<void> => {
  await run(
    `[...document.querySelectorAll('dialog[open] button')].find((el) => el.textContent.trim() === '${words}').focus()`,
  );
  await pages.view.press('Enter');
};
const focused = (): Promise<string> =>
  run('document.activeElement.id || document.activeElement.tagName');
const said = (): Promise<unknown> => pages.read('output');

describe.each(FRAMEWORKS)('%s', (framework) => {
  test.each([
    ['confirm', 'Cancel'],
    ['confirm', 'Delete'],
    ['confirmClosed', 'Cancel'],
    ['dialog', 'Done'],
    ['drawer', 'Done'],
    ['file', 'Done'],
    ['busy', 'Done'],
  ])('%s, closed with %s, gives the focus back to its button', async (part, words) => {
    await pages.load(framework);
    await open(part);
    await press(words);
    // Told once, also where the browser says a little later that it was closed
    expect(await said()).toEqual([null, 1]);
    expect(await focused()).toBe(part);
    // And it can be asked for again
    await open(part);
    await press(words);
    expect(await said()).toEqual([null, 2]);
    expect(await focused()).toBe(part);
  });

  test.each(['confirm', 'confirmClosed', 'dialog', 'drawer', 'palette', 'file', 'busy'])(
    '%s, closed with Escape, gives the focus back to its button',
    async (part) => {
      await pages.load(framework);
      await open(part);
      await pages.view.press('Escape');
      expect(await said()).toEqual([null, 1]);
      expect(await focused()).toBe(part);
    },
  );

  test('a command that takes the palette away gives the focus back', async () => {
    await pages.load(framework);
    await open('palette');
    await pages.view.press('Enter');
    await said();
    expect(await focused()).toBe('palette');
  });

  test('a gallery that goes away with a picture open gives the focus back, if the button is left', async () => {
    await pages.load(framework);
    await run(`document.getElementById('no-gallery').focus()`);
    await run(`document.querySelector('ul[aria-label="Photos"] button').click()`);
    await run(`document.getElementById('no-gallery').click()`);
    await said();
    expect(await focused()).toBe('no-gallery');
  });
});

async function open(part: string): Promise<void> {
  await run(`(() => { const el = document.getElementById('${part}'); el.focus(); el.click(); })()`);
  await said();
  expect(await run<number>(`document.querySelectorAll('dialog[open]').length`)).toBe(1);
}
