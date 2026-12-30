/**
 * The controls in a form of a real Chrome, for each framework: what they send without any state in the
 * app, what a reset brings back, what `required` stops, and that a value the app keeps stays the app's.
 */
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';

import { FRAMEWORKS } from '../../../scripts/library/compile';
import { warmChrome } from '../../../tests/support/chrome';
import { PACK_TIME } from '../../../tests/support/packed';
import { openPages, type Pages } from './openPages';

warmChrome();

let pages: Pages;
beforeAll(async () => {
  pages = await openPages('formsPage');
}, PACK_TIME);
afterAll(() => pages.close());

const FIRST = [
  ['text', 'hi'],
  ['rich', 'a'],
  ['tree', 'x'],
  ['combo', 'a'],
  ['multi', 'a'],
  ['multi', 'b'],
  ['list', 'c'],
  ['segment', 'b'],
  ['slider', '50'],
  ['range', '0'],
  ['range', '100'],
  ['date', '2026-12-22'],
  ['time', '09:30'],
  ['picker', '2026-12-23'],
  ['month', '2026-03'],
  ['clock', '09:00'],
  ['color', '#000000'],
];

describe.each(FRAMEWORKS)('%s', (framework) => {
  const run = <T>(script: string): Promise<T> => pages.view.evaluate<T>(script);
  const click = (selector: string): Promise<unknown> =>
    run(`document.querySelector(${JSON.stringify(selector)}).click()`);
  const sent = async (): Promise<unknown> => {
    await click('#send');
    return pages.read('#sent');
  };
  /** Waits until what was changed is drawn. */
  const drawn = (): Promise<unknown> => run('new Promise((r) => setTimeout(() => r(1), 100))');

  test('without any state in the app they send what they begin with', async () => {
    await pages.load(framework);
    expect(await sent()).toEqual(FIRST);
  });

  test('they keep what is chosen, and a reset brings the beginning back', async () => {
    await pages.load(framework);
    await click('#own [name="segment"][value="c"]');
    await run(`(() => {
      const slide = document.querySelector('#own [aria-label="slider"]');
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(slide, '70');
      slide.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await click('#own [aria-label="rich"]');
    await drawn();
    await run(`[...document.querySelectorAll('[role="option"]')]
      .find((one) => one.checkVisibility() && one.textContent === 'Item b').click()`);
    await drawn();
    const values = new Map((await sent()) as [string, string][]);
    expect([values.get('segment'), values.get('slider'), values.get('rich')]).toEqual([
      'c',
      '70',
      'b',
    ]);
    // An app that stops the reset keeps what is there
    await run(`document.addEventListener('reset', (e) => e.preventDefault(), { once: true })`);
    await click('#reset');
    await drawn();
    expect(new Map((await sent()) as [string, string][]).get('segment')).toBe('c');
    await click('#reset');
    await drawn();
    expect(await sent()).toEqual(FIRST);
  });

  test('a list that has to be chosen from stops the form, and gets the focus', async () => {
    await pages.load(framework);
    await run(
      `document.querySelector('#needed').addEventListener('submit', () => { globalThis.went = true; })`,
    );
    await click('#send-needed');
    await drawn();
    expect(
      await run(`[globalThis.went === true, document.activeElement.getAttribute('role')]`),
    ).toEqual([false, 'combobox']);
    await click('#needed [role="combobox"]');
    await drawn();
    await run(`document.querySelector('#needed [role="option"]').click()`);
    await drawn();
    await click('#send-needed');
    expect(await pages.read('#sent')).toEqual([['kind', 'a']]);
  });

  test('a value that the app keeps changes only when the app does', async () => {
    await pages.load(framework);
    const checked = (): Promise<unknown> =>
      run(`[...document.querySelectorAll('#kept [type="radio"]')].map((one) => one.checked)`);
    expect(await checked()).toEqual([false, true, false]);
    await click('#kept [type="radio"][value="c"]');
    await drawn();
    // It was told, and did not take it. Nor the second time
    expect(await run(`document.querySelector('#told').textContent`)).toBe('c');
    expect(await checked()).toEqual([false, true, false]);
    await click('#kept [type="radio"][value="c"]');
    await drawn();
    expect(await checked()).toEqual([false, true, false]);
    await click('#kept [type="radio"][value="a"]');
    await drawn();
    expect(await checked()).toEqual([true, false, false]);
  });

  test('a switch gives whether it is on', async () => {
    await pages.load(framework);
    await click('#kept [role="switch"]');
    await drawn();
    expect(await run(`document.querySelector('#is-on').textContent`)).toBe('true');
  });

  describe('a dialog whose state the app keeps', () => {
    /** Which dialogs are open, what was answered, and which one the app has open. */
    const now = (): Promise<string[]> =>
      run(`[
        [...document.querySelectorAll('dialog')].filter((one) => one.open).map((one) => one.querySelector('h2').textContent).join(),
        ...document.querySelector('#answer').textContent.split(' '),
      ]`);
    /** Again and again, since a dialog closes a little after it was told to. */
    const until = async (wanted: string[], tries = 40): Promise<string[]> => {
      const found = await now();
      if (Bun.deepEquals(found, wanted) || tries === 0) return found;
      await Bun.sleep(50);
      return until(wanted, tries - 1);
    };
    const becomes = async (...wanted: string[]): Promise<void> =>
      expect(await until(wanted)).toEqual(wanted);
    const show = async (which: string): Promise<void> => {
      await pages.load(framework);
      await click(`#show-${which}`);
      await becomes(which === 'plain' ? 'Plain' : which, '', which);
    };
    const button = (which: string, nth: number): string =>
      `#${which} dialog > :last-child button:nth-child(${nth})`;

    test('opens, closes, and closes on Escape', async () => {
      await show('plain');
      await click('#shut');
      // Opened again at once: the `close` event of before is still to come
      await click('#show-plain');
      await becomes('Plain', '', 'plain');
      await drawn();
      expect(await now()).toEqual(['Plain', '', 'plain']);
      await click('#shut');
      await becomes('', '', '');
      await click('#show-plain');
      await becomes('Plain', '', 'plain');
      await pages.view.press('Escape');
      await becomes('', '', '');
      // The app knows that it was closed: it opens again
      await click('#show-plain');
      await becomes('Plain', '', 'plain');
    });
    test('a question closes with yes, although `busy` is written and `false`', async () => {
      await show('ask');
      await click(button('ask', 2));
      await becomes('', 'confirm', '');
    });
    test('a question says when the user cancels, with the button and with Escape', async () => {
      await show('ask');
      await click(button('ask', 1));
      await becomes('', 'cancel', '');
      await show('ask');
      await pages.view.press('Escape');
      await becomes('', 'cancel', '');
    });
    test('a question stays while the answer is on its way, then closes', async () => {
      await show('wait');
      await click(button('wait', 2));
      await drawn();
      expect(await now()).toEqual(['wait', 'confirm', 'wait']);
      await pages.view.press('Escape');
      await drawn();
      expect(await now()).toEqual(['wait', 'confirm', 'wait']);
      await becomes('', 'confirm', '');
    });
    test('a question stays with what went wrong, until the user gives up', async () => {
      await show('fail');
      await click(button('fail', 2));
      await Bun.sleep(700);
      expect(await now()).toEqual(['fail', 'confirm', 'fail']);
      expect(await run(`document.querySelector('#fail [role="alert"]').textContent`)).toBe('No.');
      await click(button('fail', 1));
      await becomes('', 'cancel', '');
    });
  });

  test('props from data cannot bring HTML or a script in', async () => {
    await pages.load(framework);
    expect(pages.html.get(framework)).not.toMatch(/injected|window\.ran/u);
    await click('#unsafe');
    await drawn();
    expect(
      await run(`[
        document.querySelector('#injected') === null,
        globalThis.ran === undefined,
        document.querySelector('#unsafe').textContent,
        document.querySelector('#unsafe').getAttributeNames().filter((name) => /^on|action/i.test(name)).length,
      ]`),
    ).toEqual([true, true, 'Safe', 0]);
  });
});
