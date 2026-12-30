/** The language, the theme and the words that the provider hands down. */
import { afterEach, describe, expect, mock, test } from 'bun:test';

import { get } from '../../../../tests/support/chooseLists';
import { flush, setupDom } from '../../../../tests/support/dom';
import type { ComponentChildren } from '../../../../tests/support/preact';
import { parseBlocks } from '../../../theme/readTokens';

setupDom();
const { jsx, render } = await import('../../../../tests/support/preact');
const ui = await import('../../src/jsx/index');
const { en } = await import('../../src/jsx/words/words'),
  { wordsFor } = await import('../../../core/src/words');

afterEach(() => {
  render(null, document.body);
  document.documentElement.lang = '';
});
const draw = async (view: ComponentChildren): Promise<void> => {
  render(view, document.body);
  await flush(60);
};
type Ui = ReturnType<typeof ui.useUi>;
/** Hands out what `useUi` gives. */
const seen: { ui?: Ui } = {};
const now = (): Ui => {
  if (seen.ui === undefined) throw new Error('nothing was drawn');
  return seen.ui;
};
function Look() {
  seen.ui = ui.useUi();
  return null;
}
const root = (): HTMLElement => get('[data-najimu-theme]:not(html)');

describe('the provider', () => {
  test('the page is as it was once the provider is gone', async () => {
    const page = document.documentElement;
    const theme = (): string | undefined => page.dataset['najimuTheme'];
    page.dataset['najimuTheme'] = 'light';
    await draw(jsx(ui.UiProvider, { theme: 'system' }));
    expect(theme()).toBe('system');
    expect(root().lang).toBe('');
    await draw(null);
    expect(theme()).toBe('light');
    delete page.dataset['najimuTheme'];
    await draw(jsx(ui.UiProvider, { dir: 'rtl' }));
    await draw(null);
    expect(theme()).toBeUndefined();
  });

  test('the outermost one has the page, unless it is for a few parts only', async () => {
    const hasPage = (): boolean[] =>
      Array.from(document.querySelectorAll('.najimu-provider'), ({ classList }) =>
        classList.contains('is-page'),
      );
    await draw(jsx(ui.UiProvider, { children: jsx(ui.UiProvider, {}) }));
    expect(hasPage()).toEqual([true, false]);
    await draw(null);
    await draw(jsx(ui.UiProvider, { page: false }));
    expect(hasPage()).toEqual([false]);
  });

  test('a choice made inside lasts until the app gives another one', async () => {
    const onChange = mock();
    const app = (props: { locale: string; theme: 'light' | 'dark' | 'system' }) =>
      draw(jsx(ui.UiProvider, { ...props, onChange, children: jsx(Look, {}) }));
    await app({ locale: 'en-US', theme: 'light' });
    now().setTheme('dark');
    await flush(60);
    now().setLocale('ar-EG');
    await flush(60);
    expect(onChange.mock.calls).toEqual([
      [{ locale: 'en-US', theme: 'dark' }],
      [{ locale: 'ar-EG', theme: 'dark' }],
    ]);
    expect([root().lang, root().dir, root().dataset['najimuTheme']]).toEqual([
      'ar-EG',
      'rtl',
      'dark',
    ]);
    expect(document.documentElement.dataset['najimuTheme']).toBe('dark');
    await app({ locale: 'en-US', theme: 'light' }); // the same as before: the choice stays
    expect(root().lang).toBe('ar-EG');
    await app({ locale: 'ja-JP', theme: 'light' });
    expect([root().lang, root().dataset['najimuTheme']]).toEqual(['ja-JP', 'dark']);
  });

  test('without one there is the language of the page, and English words', async () => {
    const page = jsx(ui.Pagination, { label: 'P', page: 2, count: 3, href: String });
    document.documentElement.lang = 'fa-IR';
    await draw([page, jsx(Look, {})]);
    expect(get('[aria-current]').textContent).toBe('۲');
    expect(document.querySelector('[aria-label="Previous page"]')).not.toBeNull();
    now().setLocale('ja-JP');
    now().setTheme('dark'); // nothing to change
    expect(now()).toMatchObject({ locale: undefined, theme: 'light' });
  });
});

describe('the words', () => {
  const { ja, zhHans } = ui;
  test('are found by the language, its script or its country', () => {
    const words = { ja, 'zh-Hans': zhHans, 'pt-BR': { close: 'Fechar' } };
    const close = (locale: string | undefined): string =>
      ({ ...en, ...wordsFor(locale, words) }).close;
    expect(['ja', 'ja-JP', 'ja-JP-u-ca-japanese'].map(close)).toEqual([
      '閉じる',
      '閉じる',
      '閉じる',
    ]);
    expect(['zh', 'zh-CN', 'zh-SG'].map(close)).toEqual(['关闭', '关闭', '关闭']);
    // Traditional Chinese is another one, and so is the Portuguese of Portugal
    expect(['zh-TW', 'zh-HK', 'pt-PT', 'fr', undefined].map(close)).toEqual(
      Array.from({ length: 5 }, () => 'Close'),
    );
    expect(close('pt')).toBe('Fechar');
    expect(wordsFor('pt-BR', words)).toEqual({ close: 'Fechar' });
    expect(wordsFor('pt-BR', words)).toBe(wordsFor('pt', words));
    expect(wordsFor('ja', undefined)).toBeUndefined();
  });
  test('every language says all of it, with what it is about', () => {
    [en, ja, zhHans].forEach((words) => {
      expect(Object.keys(words)).toEqual(Object.keys(en));
      expect([words.remove('X'), words.move('X')].every((text) => text.includes('X'))).toBe(true);
      expect(words.moved('X', 2, 5)).toMatch(/X.*[25].*[25]/u);
      expect(words.found(3)).toContain('3');
      expect(words.found(0)).not.toContain('0');
    });
    expect([en.found(1), en.found(2)]).toEqual(['1 result', '2 results']);
  });
});

test('`system` has the same dark tokens as `dark`', async () => {
  const read = (path: string): Promise<string> =>
    Bun.file(new URL(`../../${path}`, import.meta.url)).text();
  const varsOf = (css: string, selector: string) =>
    parseBlocks(css)
      .filter((block) => block.selectors.some((one) => one.includes(selector)))
      .flatMap(({ vars }) => vars.entries().toArray());
  const own = await read('../core/src/provider.module.css');
  const system = varsOf(own.slice(own.indexOf('@media')).replace(/@media[^{]*\{/u, ''), 'system');
  expect(system).toEqual(varsOf(await read('../theme/src/tokens/purpose.css'), 'dark'));
  expect(system.length).toBeGreaterThan(20);
});
